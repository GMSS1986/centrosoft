import type Anthropic from '@anthropic-ai/sdk';
import { getAiClient, AI_MODEL, usageCostUsd } from './client.js';

// Agente entrevistador (F6): conduz o questionário publicado em conversa natural, uma pergunta
// por vez, e grava as respostas estruturadas via a tool `record_answer`. Streaming token a token;
// adaptive thinking (decisão do skill claude-api). Detecta contradições com respostas anteriores.

interface QuestionCtx {
  id: string;
  text: string;
  type: string; // closed | consultative
}
interface AnswerCtx {
  questionId: string;
  value: unknown;
  capturedRules: string;
}

interface Contradiction {
  questionId: string;
  previous: string;
  current: string;
  note: string;
}

interface RunTurnArgs {
  history: { role: 'user' | 'assistant'; content: string }[];
  userText: string;
  questions: QuestionCtx[];
  answers: AnswerCtx[];
  clientName: string;
  onText: (delta: string) => void;
  saveAnswer: (questionId: string, value: string, capturedRules: string) => Promise<void>;
  onContradiction: (c: Contradiction) => void;
}

interface TurnResult {
  assistantText: string;
  costUsd: number;
  inputTokens: number;
  outputTokens: number;
  recorded: string[];
}

const RECORD_ANSWER_TOOL: Anthropic.Tool = {
  name: 'record_answer',
  description:
    'Registra a resposta do cliente a uma pergunta do questionário. Chame sempre que o cliente ' +
    'responder ou revisar uma pergunta — use o questionId exato do bloco de perguntas.',
  input_schema: {
    type: 'object',
    properties: {
      questionId: { type: 'string', description: 'ID da pergunta respondida (do bloco de perguntas)' },
      value: { type: 'string', description: 'Resposta do cliente, normalizada e objetiva' },
      capturedRules: { type: 'string', description: 'Regras de negócio/observações relevantes capturadas (opcional)' },
    },
    required: ['questionId', 'value'],
  },
};

const FLAG_CONTRADICTION_TOOL: Anthropic.Tool = {
  name: 'flag_contradiction',
  description:
    'Sinaliza quando uma resposta nova do cliente contradiz uma resposta já capturada. Chame ANTES ' +
    'de regravar, para a interface destacar a divergência ao usuário. Use o questionId do bloco de perguntas.',
  input_schema: {
    type: 'object',
    properties: {
      questionId: { type: 'string', description: 'ID da pergunta cuja resposta mudou' },
      previous: { type: 'string', description: 'O que havia sido dito antes' },
      current: { type: 'string', description: 'O que o cliente disse agora' },
      note: { type: 'string', description: 'Observação curta sobre a divergência (opcional)' },
    },
    required: ['questionId', 'previous', 'current'],
  },
};

function buildSystem(args: RunTurnArgs): string {
  const answered = new Set(args.answers.map((a) => a.questionId));
  const questionsBlock = args.questions
    .map((q) => `- [${q.id}] (${q.type})${answered.has(q.id) ? ' ✔ respondida' : ''}: ${q.text}`)
    .join('\n');
  const answersBlock = args.answers.length
    ? args.answers.map((a) => `- [${a.questionId}] = ${JSON.stringify(a.value)}`).join('\n')
    : '(nenhuma ainda)';

  return [
    'Você é um consultor comercial da CIGAM conduzindo uma entrevista de levantamento de escopo',
    `com o cliente "${args.clientName}". Objetivo: entender a operação e responder o questionário abaixo.`,
    '',
    'Regras da conversa:',
    '- Fale em português do Brasil, de forma cordial, objetiva e profissional.',
    '- Conduza UMA pergunta por vez; não despeje a lista inteira. Adapte a linguagem ao contexto do cliente.',
    '- Sempre que o cliente responder algo que cubra uma pergunta, chame a tool record_answer com o questionId.',
    '- Se uma nova resposta contradisser uma anterior, chame a tool flag_contradiction, aponte a divergência de forma gentil e confirme antes de regravar.',
    '- Quando todas as perguntas estiverem respondidas, faça um breve resumo e informe que a entrevista foi concluída.',
    '',
    'Perguntas do questionário:',
    questionsBlock || '(questionário sem perguntas)',
    '',
    'Respostas já capturadas:',
    answersBlock,
  ].join('\n');
}

export async function runInterviewTurn(args: RunTurnArgs): Promise<TurnResult> {
  const client = getAiClient();
  const system = buildSystem(args);

  const messages: Anthropic.MessageParam[] = [
    ...args.history.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: args.userText },
  ];

  let assistantText = '';
  let inputTokens = 0;
  let outputTokens = 0;
  let costUsd = 0;
  const recorded: string[] = [];

  // Loop de tool use: transmite texto, executa record_answer e continua até o modelo encerrar o turno.
  for (let guard = 0; guard < 8; guard++) {
    const stream = client.messages.stream({
      model: AI_MODEL,
      max_tokens: 8000,
      thinking: { type: 'adaptive' },
      system,
      tools: [RECORD_ANSWER_TOOL, FLAG_CONTRADICTION_TOOL],
      messages,
    });
    stream.on('text', (delta) => {
      assistantText += delta;
      args.onText(delta);
    });
    const msg = await stream.finalMessage();

    inputTokens += (msg.usage.input_tokens ?? 0) + (msg.usage.cache_creation_input_tokens ?? 0);
    outputTokens += msg.usage.output_tokens ?? 0;
    costUsd += usageCostUsd(msg.usage);
    messages.push({ role: 'assistant', content: msg.content });

    if (msg.stop_reason !== 'tool_use') break;

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const block of msg.content) {
      if (block.type !== 'tool_use') continue;
      if (block.name === 'record_answer') {
        const input = block.input as { questionId: string; value: string; capturedRules?: string };
        await args.saveAnswer(String(input.questionId), String(input.value ?? ''), input.capturedRules ?? '');
        recorded.push(String(input.questionId));
        toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: 'Resposta registrada.' });
      } else if (block.name === 'flag_contradiction') {
        const input = block.input as { questionId: string; previous: string; current: string; note?: string };
        args.onContradiction({
          questionId: String(input.questionId),
          previous: String(input.previous ?? ''),
          current: String(input.current ?? ''),
          note: String(input.note ?? ''),
        });
        toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: 'Contradição sinalizada.' });
      }
    }
    messages.push({ role: 'user', content: toolResults });
  }

  return { assistantText, costUsd, inputTokens, outputTokens, recorded };
}
