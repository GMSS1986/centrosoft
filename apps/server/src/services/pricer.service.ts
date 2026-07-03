import { Questionnaire, Routine, Multiplier, type IProposalScope } from '../models/index.js';
import { env } from '../config/env.js';
import { interviewService } from './interview.service.js';
import { answerService } from './answer.service.js';
import { proposalScopeService } from './proposal-scope.service.js';
import { aiConfigured } from '../ai/client.js';
import { runPricerAgent, type RoutineHit } from '../ai/pricer.js';

// Escapa um termo para uso seguro dentro de RegExp (busca de rotinas do agente).
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Rotinas implicadas pelas respostas capturadas. Cada pergunta respondida → sua `suggestedRoutine`
// (da versão publicada). Regra de negócio: uma rotina sugerida **ativa o módulo** — então o escopo
// recebe TODAS as rotinas `standard` do módulo (baseline; mesma semântica do "marcar módulo" no
// montador manual) MAIS a própria sugerida (cobre `extra`). Base comum do build (substitui) e do
// autoSync (soma).
async function impliedRoutineIds(companyId: string, opportunityId: string, questionnaireId: unknown): Promise<string[]> {
  const questionnaire = await Questionnaire.findOne({ _id: questionnaireId, company: companyId, is_deleted: false });
  const suggested = new Map<string, string>();
  for (const q of questionnaire?.questionsSnapshot ?? []) {
    if (q.suggestedRoutine) suggested.set(String(q.question), String(q.suggestedRoutine));
  }
  const answers = await answerService.list(companyId, opportunityId);
  const suggestedIds = [...new Set(answers.map((a) => suggested.get(String(a.question))).filter((r): r is string => !!r))];
  if (!suggestedIds.length) return [];

  // Módulos ativados pelas rotinas sugeridas → puxa as `standard` de cada módulo (baseline).
  const suggestedRoutines = await Routine.find({ _id: { $in: suggestedIds }, company: companyId, is_deleted: false });
  const moduleIds = [...new Set(suggestedRoutines.map((r) => (r.module ? String(r.module) : '')).filter(Boolean))];
  const standardOfModules = moduleIds.length
    ? await Routine.find({ company: companyId, is_deleted: false, scopeType: 'standard', module: { $in: moduleIds } })
    : [];

  const result = new Set<string>(suggestedIds); // inclui as sugeridas (cobre `extra`)
  for (const r of standardOfModules) result.add(String(r._id));
  return [...result];
}

// Camada determinística da F6b: monta/atualiza o ProposalScope rascunho a partir das respostas
// já capturadas na entrevista, mapeando cada pergunta respondida → sua `suggestedRoutine` (F3).
// Não usa LLM nem o catálogo inteiro no prompt — é a base sobre a qual o agente precificador
// (tool use) vai refinar em seguida.

export const pricerService = {
  async buildScopeFromAnswers(companyId: string, opportunityId: string): Promise<IProposalScope> {
    const interview = await interviewService.get(companyId, opportunityId);
    if (!interview) {
      throw Object.assign(new Error('Inicie a entrevista antes de montar o escopo'), { statusCode: 400 });
    }

    // Rotinas derivadas das perguntas respondidas (substitui a seleção do rascunho — reset autoritativo).
    const routineIds = await impliedRoutineIds(companyId, opportunityId, interview.questionnaire);

    // Atualiza o rascunho existente da oportunidade ou cria um novo (recalcula o preço).
    const scopes = await proposalScopeService.list(companyId, opportunityId);
    const draft = scopes.find((s) => s.status === 'draft');
    if (draft) {
      const updated = await proposalScopeService.update(String(draft._id), companyId, { routineIds });
      return updated as IProposalScope;
    }
    return proposalScopeService.create({
      companyId,
      opportunityId,
      name: 'Proposta (entrevista)',
      routineIds,
    });
  },

  // Sync automático (F6c — evolução): a cada resposta capturada, ACRESCENTA ao rascunho as rotinas
  // implicadas (união, não-destrutivo — nunca remove seleção manual/IA). Determinístico, sem custo.
  // No-op se não há entrevista, nada implicado ainda, ou nada novo a somar.
  async autoSyncScope(companyId: string, opportunityId: string): Promise<IProposalScope | null> {
    const interview = await interviewService.get(companyId, opportunityId);
    if (!interview) return null;

    const implied = await impliedRoutineIds(companyId, opportunityId, interview.questionnaire);
    const scopes = await proposalScopeService.list(companyId, opportunityId);
    const draft = scopes.find((s) => s.status === 'draft');

    if (!draft) {
      if (!implied.length) return null;
      return proposalScopeService.create({ companyId, opportunityId, name: 'Proposta (entrevista)', routineIds: implied });
    }

    const existing = draft.lines.map((l) => String(l.routine));
    const merged = [...new Set([...existing, ...implied])];
    if (merged.length === existing.length) return draft as IProposalScope; // nada novo → sem update
    return (await proposalScopeService.update(String(draft._id), companyId, { routineIds: merged })) as IProposalScope;
  },

  // Refina o escopo com o AGENTE LLM precificador: parte do escopo determinístico, busca rotinas
  // no catálogo (tool search_routines) e define seleção + multiplicadores. O custo entra no teto.
  async priceFromInterview(companyId: string, opportunityId: string): Promise<IProposalScope> {
    if (!aiConfigured()) {
      throw Object.assign(new Error('IA não configurada (defina ANTHROPIC_API_KEY no .env)'), { statusCode: 400 });
    }
    const interview = await interviewService.get(companyId, opportunityId);
    if (!interview) throw Object.assign(new Error('Inicie a entrevista antes'), { statusCode: 400 });
    if (interview.costUsd >= env.AI_COST_CEILING_USD) {
      throw Object.assign(new Error('Teto de custo desta oportunidade atingido'), { statusCode: 400 });
    }

    // Semeia o rascunho determinístico (garante um ProposalScope) e usa como ponto de partida.
    const seed = await this.buildScopeFromAnswers(companyId, opportunityId);

    // Contexto: respostas com o texto da pergunta + multiplicadores ativos.
    const questionnaire = await Questionnaire.findOne({ _id: interview.questionnaire, company: companyId, is_deleted: false });
    const textByQuestion = new Map<string, string>();
    for (const q of questionnaire?.questionsSnapshot ?? []) textByQuestion.set(String(q.question), q.text);
    const answers = (await answerService.list(companyId, opportunityId)).map((a) => ({
      text: textByQuestion.get(String(a.question)) ?? '(pergunta)',
      value: a.value,
      capturedRules: a.capturedRules,
    }));
    const multipliers = (await Multiplier.find({ company: companyId, active: true, is_deleted: false })).map((m) => ({
      id: String(m._id),
      name: m.name,
      factor: m.factor,
      condition: m.condition,
    }));

    // Tool de busca: só as rotinas que casam com o termo (limite 20) — não o catálogo inteiro.
    const searchRoutines = async (query: string): Promise<RoutineHit[]> => {
      const re = new RegExp(escapeRe(query.trim()), 'i');
      const rows = await Routine.find({
        company: companyId,
        is_deleted: false,
        $or: [{ name: re }, { code: re }],
      }).limit(20);
      return rows.map((r) => ({ id: String(r._id), code: r.code, name: r.name, hours: r.hours, scopeType: r.scopeType }));
    };

    const result = await runPricerAgent({
      answers,
      multipliers,
      currentRoutineIds: seed.lines.map((l) => String(l.routine)),
      searchRoutines,
    });

    // Custo do precificador também conta para o teto da oportunidade.
    interview.inputTokens += result.inputTokens;
    interview.outputTokens += result.outputTokens;
    interview.costUsd += result.costUsd;
    await interview.save();

    const updated = await proposalScopeService.update(String(seed._id), companyId, {
      routineIds: result.routineIds,
      multiplierIds: result.multiplierIds,
    });
    return (updated ?? seed) as IProposalScope;
  },
};
