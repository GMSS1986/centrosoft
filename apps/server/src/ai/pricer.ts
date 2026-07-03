import type Anthropic from '@anthropic-ai/sdk';
import { getAiClient, AI_MODEL, usageCostUsd } from './client.js';

// Agente precificador (F6b): a partir das respostas da entrevista, monta o escopo buscando as
// rotinas relevantes no catálogo (tool `search_routines` — não despeja as ~1.286 rotinas no
// prompt, respeitando o teto de custo) e definindo a seleção final + multiplicadores.

interface AnswerCtx {
  text: string; // texto da pergunta
  value: unknown; // resposta
  capturedRules: string;
}
interface MultiplierCtx {
  id: string;
  name: string;
  factor: number;
  condition: string;
}
export interface RoutineHit {
  id: string;
  code: string;
  name: string;
  hours: number;
  scopeType: string;
}

interface RunPricerArgs {
  answers: AnswerCtx[];
  multipliers: MultiplierCtx[];
  currentRoutineIds: string[];
  searchRoutines: (query: string) => Promise<RoutineHit[]>;
}

interface PricerResult {
  routineIds: string[];
  multiplierIds: string[];
  costUsd: number;
  inputTokens: number;
  outputTokens: number;
}

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'search_routines',
    description:
      'Busca rotinas no catálogo por texto (nome ou código). Use ANTES de selecionar — nunca invente ' +
      'códigos/ids. Faça buscas objetivas por tema (ex.: "nota fiscal", "estoque", "folha").',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Termo de busca (nome ou código da rotina)' } },
      required: ['query'],
    },
  },
  {
    name: 'select_routines',
    description: 'Define a lista FINAL de rotinas do escopo (substitui a seleção atual). Use os ids da busca.',
    input_schema: {
      type: 'object',
      properties: { routineIds: { type: 'array', items: { type: 'string' }, description: 'ids das rotinas' } },
      required: ['routineIds'],
    },
  },
  {
    name: 'set_multipliers',
    description: 'Aplica multiplicadores opcionais ao preço (ids da lista fornecida). Passe [] para nenhum.',
    input_schema: {
      type: 'object',
      properties: { multiplierIds: { type: 'array', items: { type: 'string' }, description: 'ids dos multiplicadores' } },
      required: ['multiplierIds'],
    },
  },
];

function buildSystem(): string {
  return [
    'Você é o agente precificador da CIGAM. Com base nas respostas da entrevista, monte o escopo do projeto.',
    '- Primeiro use search_routines para localizar as rotinas que atendem ao que o cliente descreveu.',
    '- Nunca invente ids/códigos: só selecione rotinas retornadas pela busca.',
    '- Prefira rotinas padrão (standard) que cubram as necessidades reveladas nas respostas.',
    '- Ao terminar, chame select_routines com a lista final e set_multipliers com os aplicáveis (ou []).',
    '- Seja econômico: poucas buscas objetivas. Não peça confirmação — execute e finalize.',
  ].join('\n');
}

function buildKickoff(args: RunPricerArgs): string {
  const answers = args.answers.length
    ? args.answers.map((a) => `- ${a.text} → ${JSON.stringify(a.value)}${a.capturedRules ? ` (regras: ${a.capturedRules})` : ''}`).join('\n')
    : '(sem respostas capturadas)';
  const multipliers = args.multipliers.length
    ? args.multipliers.map((m) => `- [${m.id}] ${m.name} (×${m.factor})${m.condition ? ` — ${m.condition}` : ''}`).join('\n')
    : '(nenhum multiplicador disponível)';
  return [
    'Respostas capturadas na entrevista:',
    answers,
    '',
    'Multiplicadores disponíveis:',
    multipliers,
    '',
    `Seleção atual (ponto de partida, pode ajustar): ${args.currentRoutineIds.length} rotina(s).`,
    'Monte o escopo agora.',
  ].join('\n');
}

export async function runPricerAgent(args: RunPricerArgs): Promise<PricerResult> {
  const client = getAiClient();
  const system = buildSystem();
  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: buildKickoff(args) }];

  let routineIds = [...args.currentRoutineIds];
  let multiplierIds: string[] = [];
  let costUsd = 0;
  let inputTokens = 0;
  let outputTokens = 0;

  for (let guard = 0; guard < 12; guard++) {
    const msg = await client.messages.create({
      model: AI_MODEL,
      max_tokens: 4000,
      thinking: { type: 'adaptive' },
      system,
      tools: TOOLS,
      messages,
    });
    inputTokens += (msg.usage.input_tokens ?? 0) + (msg.usage.cache_creation_input_tokens ?? 0);
    outputTokens += msg.usage.output_tokens ?? 0;
    costUsd += usageCostUsd(msg.usage);
    messages.push({ role: 'assistant', content: msg.content });

    if (msg.stop_reason !== 'tool_use') break;

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of msg.content) {
      if (block.type !== 'tool_use') continue;
      if (block.name === 'search_routines') {
        const q = (block.input as { query: string }).query ?? '';
        const hits = await args.searchRoutines(String(q));
        results.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(hits) });
      } else if (block.name === 'select_routines') {
        routineIds = ((block.input as { routineIds: string[] }).routineIds ?? []).map(String);
        results.push({ type: 'tool_result', tool_use_id: block.id, content: `Selecionadas ${routineIds.length} rotinas.` });
      } else if (block.name === 'set_multipliers') {
        multiplierIds = ((block.input as { multiplierIds: string[] }).multiplierIds ?? []).map(String);
        results.push({ type: 'tool_result', tool_use_id: block.id, content: `Aplicados ${multiplierIds.length} multiplicadores.` });
      }
    }
    messages.push({ role: 'user', content: results });
  }

  return { routineIds, multiplierIds, costUsd, inputTokens, outputTokens };
}
