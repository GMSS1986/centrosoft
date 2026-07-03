import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env.js';

// Cliente Anthropic singleton (F6). Modelo default claude-opus-4-8 (decisão #9), configurável
// por AI_MODEL. Lê a key de ANTHROPIC_API_KEY (env). Streaming + adaptive thinking nos agentes.

let client: Anthropic | null = null;

export function aiConfigured(): boolean {
  return env.ANTHROPIC_API_KEY.length > 0;
}

export function getAiClient(): Anthropic {
  if (!aiConfigured()) {
    throw Object.assign(new Error('IA não configurada (defina ANTHROPIC_API_KEY no .env)'), { statusCode: 400 });
  }
  if (!client) client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return client;
}

export const AI_MODEL = env.AI_MODEL;

// Preço por 1M tokens (US$) por modelo — base do teto de custo por oportunidade.
const PRICING: Record<string, { input: number; output: number }> = {
  'claude-opus-4-8': { input: 5, output: 25 },
  'claude-sonnet-5': { input: 3, output: 15 },
  'claude-haiku-4-5': { input: 1, output: 5 },
};

interface Usage {
  input_tokens?: number;
  output_tokens?: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
}

// Converte usage de uma resposta em custo US$ (cache-read a 10% do input).
export function usageCostUsd(usage: Usage, model: string = AI_MODEL): number {
  const rate = PRICING[model] ?? PRICING['claude-opus-4-8'];
  const input = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
  const cacheRead = usage.cache_read_input_tokens ?? 0;
  const output = usage.output_tokens ?? 0;
  return (input * rate.input + cacheRead * rate.input * 0.1 + output * rate.output) / 1_000_000;
}
