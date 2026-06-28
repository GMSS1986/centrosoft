import Fastify, { type FastifyError } from 'fastify';
import cors from '@fastify/cors';
import { ZodError } from 'zod';
import { env } from './config/env.js';
import { authPlugin } from './plugins/auth.js';
import { authRoutes } from './routes/auth.routes.js';
import { taskRoutes } from './routes/task.routes.js';
import { moduleRoutes } from './routes/module.routes.js';
import { subareaRoutes } from './routes/subarea.routes.js';
import { routineRoutes } from './routes/routine.routes.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
    },
  });

  await app.register(cors, { origin: env.CORS_ORIGIN, credentials: true });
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
  // F1 — Catálogo (base de conhecimento)
  await app.register(moduleRoutes, { prefix: '/api/modules' });
  await app.register(subareaRoutes, { prefix: '/api/subareas' });
  await app.register(routineRoutes, { prefix: '/api/routines' });

  return app;
}
