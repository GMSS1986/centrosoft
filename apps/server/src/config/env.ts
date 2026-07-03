import { z } from 'zod';

// Validação das env vars na subida. Processo aborta se algo inválido.
// .env único vive na RAIZ do monorepo (carregado via --env-file no dev/start).
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa de no mínimo 32 caracteres'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  // F6 — Entrevista IA (Anthropic). Key opcional para o server subir sem IA em dev;
  // as rotas de entrevista falham com 400 claro quando ausente.
  ANTHROPIC_API_KEY: z.string().default(''),
  AI_MODEL: z.string().default('claude-opus-4-8'),
  AI_COST_CEILING_USD: z.coerce.number().default(2), // teto de custo por oportunidade (risco C)
  // F6c — anexos das respostas. Storage local em dev (dir resolvido a partir do cwd do server);
  // trocável por S3 em prod via a abstração em utils/storage.ts.
  UPLOAD_DIR: z.string().default('uploads'),
  UPLOAD_MAX_BYTES: z.coerce.number().default(10 * 1024 * 1024), // 10 MB por arquivo
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('[env] Variáveis de ambiente inválidas:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
