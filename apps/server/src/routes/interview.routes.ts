import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { env } from '../config/env.js';
import { interviewService } from '../services/interview.service.js';
import { answerService } from '../services/answer.service.js';
import { pricerService } from '../services/pricer.service.js';
import { aiConfigured } from '../ai/client.js';
import { runInterviewTurn } from '../ai/interviewer.js';
import { storage, isValidKey, displayName } from '../utils/storage.js';

const messageSchema = z.object({ message: z.string().min(1) });
const answerSchema = z.object({ questionId: z.string().min(1), value: z.string() });

export async function interviewRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  // Estado da entrevista (cria com saudação se ainda não existir).
  app.get('/:opportunityId', async (req) => {
    const { opportunityId } = req.params as { opportunityId: string };
    const interview = await interviewService.getOrCreate(req.auth.companyId, opportunityId);
    return interview;
  });

  // Perguntas do questionário + estado de resposta (para o formulário objetivo — perguntas closed).
  app.get('/:opportunityId/questions', async (req) => {
    const { opportunityId } = req.params as { opportunityId: string };
    return interviewService.listQuestions(req.auth.companyId, opportunityId);
  });

  // Captura determinística de uma resposta `closed` (sem LLM, sem custo). Consultivas só via chat.
  app.post('/:opportunityId/answer', async (req, reply) => {
    const { opportunityId } = req.params as { opportunityId: string };
    const { questionId, value } = answerSchema.parse(req.body);
    const companyId = req.auth.companyId;

    const interview = await interviewService.get(companyId, opportunityId);
    if (!interview) return reply.code(400).send({ error: 'Inicie a entrevista antes de responder' });

    const questionnaire = await interviewService.questionnaireFor(interview);
    const snap = (questionnaire?.questionsSnapshot ?? []).find((q) => String(q.question) === questionId);
    if (!snap) return reply.code(400).send({ error: 'Pergunta fora do questionário da entrevista' });
    if (snap.type !== 'closed') return reply.code(400).send({ error: 'Perguntas consultivas são respondidas pela conversa' });

    const answer = await answerService.upsert({
      companyId,
      opportunityId,
      questionId,
      questionnaireVersion: interview.questionnaireVersion,
      value,
    });
    // Auto-preço (aditivo): mantém o escopo rascunho em dia com as respostas. Best-effort.
    try {
      await pricerService.autoSyncScope(companyId, opportunityId);
    } catch (err) {
      app.log.error(err);
    }
    return answer;
  });

  // Monta/atualiza o escopo (rascunho) a partir das respostas capturadas na entrevista (F6b —
  // camada determinística via suggestedRoutine). Devolve o ProposalScope recalculado.
  app.post('/:opportunityId/build-scope', async (req) => {
    const { opportunityId } = req.params as { opportunityId: string };
    return pricerService.buildScopeFromAnswers(req.auth.companyId, opportunityId);
  });

  // Refina o escopo com o agente LLM precificador (busca de rotinas + multiplicadores; custo no teto).
  app.post('/:opportunityId/price', async (req) => {
    const { opportunityId } = req.params as { opportunityId: string };
    return pricerService.priceFromInterview(req.auth.companyId, opportunityId);
  });

  // Anexa um arquivo à resposta de uma pergunta (F6c). Multipart; guarda a key em Answer.attachments.
  app.post('/:opportunityId/answer/:questionId/attachment', async (req, reply) => {
    const { opportunityId, questionId } = req.params as { opportunityId: string; questionId: string };
    const companyId = req.auth.companyId;

    const interview = await interviewService.get(companyId, opportunityId);
    if (!interview) return reply.code(400).send({ error: 'Inicie a entrevista antes de anexar' });
    const questionnaire = await interviewService.questionnaireFor(interview);
    const snap = (questionnaire?.questionsSnapshot ?? []).find((q) => String(q.question) === questionId);
    if (!snap) return reply.code(400).send({ error: 'Pergunta fora do questionário da entrevista' });

    const file = await req.file();
    if (!file) return reply.code(400).send({ error: 'Nenhum arquivo enviado' });
    const buffer = await file.toBuffer();
    if (file.file.truncated) return reply.code(413).send({ error: 'Arquivo excede o limite permitido' });

    const key = await storage.save(companyId, opportunityId, file.filename, buffer);
    const answer = await answerService.addAttachment({
      companyId,
      opportunityId,
      questionId,
      questionnaireVersion: interview.questionnaireVersion,
      key,
    });
    return { key, name: displayName(key), attachments: answer.attachments };
  });

  // Download de um anexo (escopado por company — valida que a key pertence à oportunidade).
  app.get('/:opportunityId/attachment/:key/download', async (req, reply) => {
    const { opportunityId, key } = req.params as { opportunityId: string; key: string };
    const companyId = req.auth.companyId;
    if (!isValidKey(key)) return reply.code(400).send({ error: 'Anexo inválido' });
    if (!(await answerService.hasAttachment(companyId, opportunityId, key))) {
      return reply.code(404).send({ error: 'Anexo não encontrado' });
    }
    const stream = await storage.readStream(companyId, opportunityId, key);
    reply.header('Content-Disposition', `attachment; filename="${displayName(key)}"`);
    reply.type('application/octet-stream');
    return reply.send(stream);
  });

  // Remove um anexo (do banco e do disco).
  app.delete('/:opportunityId/attachment/:key', async (req, reply) => {
    const { opportunityId, key } = req.params as { opportunityId: string; key: string };
    const companyId = req.auth.companyId;
    if (!isValidKey(key)) return reply.code(400).send({ error: 'Anexo inválido' });
    const answer = await answerService.removeAttachment(companyId, opportunityId, key);
    if (!answer) return reply.code(404).send({ error: 'Anexo não encontrado' });
    await storage.remove(companyId, opportunityId, key);
    return { ok: true, attachments: answer.attachments };
  });

  // Envia uma mensagem e recebe a resposta do agente por SSE (streaming token a token).
  app.post('/:opportunityId/message', async (req, reply) => {
    const { opportunityId } = req.params as { opportunityId: string };
    const { message } = messageSchema.parse(req.body);
    const companyId = req.auth.companyId;

    if (!aiConfigured()) {
      return reply.code(400).send({ error: 'IA não configurada (defina ANTHROPIC_API_KEY no .env)' });
    }

    // Pode lançar 400 (oportunidade inválida / sem questionário publicado) — handler normal trata.
    const interview = await interviewService.getOrCreate(companyId, opportunityId);
    const questionnaire = await interviewService.questionnaireFor(interview);

    // A partir daqui assumimos o stream HTTP (SSE).
    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    const send = (obj: unknown) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

    try {
      // Teto de custo por oportunidade (risco C).
      if (interview.costUsd >= env.AI_COST_CEILING_USD) {
        send({ type: 'done', costUsd: interview.costUsd, ceilingUsd: env.AI_COST_CEILING_USD, ceilingReached: true });
        return res.end();
      }

      const questions = (questionnaire?.questionsSnapshot ?? []).map((q) => ({
        id: String(q.question),
        text: q.text,
        type: q.type,
      }));
      const answers = (await answerService.list(companyId, opportunityId)).map((a) => ({
        questionId: String(a.question),
        value: a.value,
        capturedRules: a.capturedRules,
      }));

      // Histórico p/ a API: começa no 1º turno do usuário (descarta a saudação inicial do assistente).
      const history = interview.messages.map((m) => ({ role: m.role, content: m.content }));
      while (history.length && history[0].role === 'assistant') history.shift();

      const result = await runInterviewTurn({
        history,
        userText: message,
        questions,
        answers,
        clientName: '',
        onText: (delta) => send({ type: 'delta', text: delta }),
        saveAnswer: async (questionId, value, capturedRules) => {
          await answerService.upsert({
            companyId,
            opportunityId,
            questionId,
            questionnaireVersion: interview.questionnaireVersion,
            value,
            capturedRules,
          });
          send({ type: 'answer', questionId });
        },
        onContradiction: (c) => {
          const message = c.note || `"${c.previous}" → "${c.current}"`;
          send({ type: 'contradiction', questionId: c.questionId, message });
        },
      });

      // Persiste turno + custo.
      interview.messages.push({ role: 'user', content: message, at: new Date() });
      interview.messages.push({ role: 'assistant', content: result.assistantText, at: new Date() });
      interview.inputTokens += result.inputTokens;
      interview.outputTokens += result.outputTokens;
      interview.costUsd += result.costUsd;
      await interview.save();

      // Auto-preço (aditivo) quando o turno gravou respostas. Best-effort — não derruba a resposta.
      if (result.recorded.length) {
        try {
          await pricerService.autoSyncScope(companyId, opportunityId);
        } catch (err) {
          app.log.error(err);
        }
      }

      const ceilingReached = interview.costUsd >= env.AI_COST_CEILING_USD;
      send({ type: 'done', costUsd: interview.costUsd, ceilingUsd: env.AI_COST_CEILING_USD, ceilingReached });
      res.end();
    } catch (err) {
      app.log.error(err);
      send({ type: 'error', message: (err as Error).message || 'Erro na entrevista' });
      res.end();
    }
  });
}
