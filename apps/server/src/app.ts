import Fastify, { type FastifyError } from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { ZodError } from 'zod';
import { env } from './config/env.js';
import { authPlugin } from './plugins/auth.js';
import { authRoutes } from './routes/auth.routes.js';
import { taskRoutes } from './routes/task.routes.js';
import { moduleRoutes } from './routes/module.routes.js';
import { routineRoutes } from './routes/routine.routes.js';
import { modalityRoutes } from './routes/modality.routes.js';
import { questionRoutes } from './routes/question.routes.js';
import { questionnaireRoutes } from './routes/questionnaire.routes.js';
import { proposalTemplateRoutes } from './routes/proposal-template.routes.js';
import { pricingConfigRoutes } from './routes/pricing-config.routes.js';
import { multiplierRoutes } from './routes/multiplier.routes.js';
import { pipelineStageRoutes } from './routes/pipeline-stage.routes.js';
import { opportunityRoutes } from './routes/opportunity.routes.js';
import { clientUnitRoutes } from './routes/client-unit.routes.js';
import { proposalScopeRoutes } from './routes/proposal-scope.routes.js';
import { interviewRoutes } from './routes/interview.routes.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
    },
  });

  await app.register(cors, { origin: env.CORS_ORIGIN, credentials: true });
  await app.register(multipart, { limits: { fileSize: env.UPLOAD_MAX_BYTES, files: 1 } });
  await app.register(authPlugin);

  // Handler de erro central: Zod → 400, erros com statusCode → respectivo código.
  app.setErrorHandler((err: FastifyError, _req, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({ error: 'Validação falhou', issues: err.flatten().fieldErrors });
    }
    const status = (err as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) app.log.error(err);
    return reply.code(status).send({ error: err.message || 'Erro interno' });
  });

  app.get('/health', async () => ({ ok: true }));

  // Rotas montadas sob /api (prefixo). Routes só validam input e chamam o service.
  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(taskRoutes, { prefix: '/api/tasks' });
  // F1 — Catálogo (base de conhecimento): Módulo → Rotina
  await app.register(moduleRoutes, { prefix: '/api/modules' });
  await app.register(routineRoutes, { prefix: '/api/routines' });
  // F3 — Base de conhecimento: Modalidade · Pergunta · Questionário (versionado)
  await app.register(modalityRoutes, { prefix: '/api/modalities' });
  await app.register(questionRoutes, { prefix: '/api/questions' });
  await app.register(questionnaireRoutes, { prefix: '/api/questionnaires' });
  // F4 — Contexto comercial: Template de proposta · Config de preço (singleton) · Multiplicador
  await app.register(proposalTemplateRoutes, { prefix: '/api/proposal-templates' });
  await app.register(pricingConfigRoutes, { prefix: '/api/pricing-config' });
  await app.register(multiplierRoutes, { prefix: '/api/multipliers' });
  // F5a — CRM: Funil (dinâmico) · Oportunidade · Unidade/CNPJ do cliente
  await app.register(pipelineStageRoutes, { prefix: '/api/pipeline-stages' });
  await app.register(opportunityRoutes, { prefix: '/api/opportunities' });
  await app.register(clientUnitRoutes, { prefix: '/api/client-units' });
  // F5b — Escopo + Motor de preço: ProposalScope (snapshot da proposta)
  await app.register(proposalScopeRoutes, { prefix: '/api/proposal-scopes' });
  // F6 — Entrevista IA: agente entrevistador (SSE) + respostas estruturadas
  await app.register(interviewRoutes, { prefix: '/api/interviews' });

  return app;
}
