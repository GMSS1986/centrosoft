import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { routineService } from '../services/routine.service.js';

const createRoutineSchema = z.object({
  module: z.string().min(1),
  code: z.string().min(1),
  name: z.string().min(1),
  scopeType: z.enum(['standard', 'extra']).optional(),
  hours: z.number().optional(),
  stage: z.enum(['levantamento', 'parametrizacao', 'treinamento', 'homologacao', 'limpeza', 'golive']).optional(),
  location: z.enum(['onsite', 'remote', 'both']).optional(),
  requiresUser: z.boolean().optional(),
  clientResponsible: z.boolean().optional(),
  complexity: z.enum(['low', 'medium', 'high']).optional(),
  implNotes: z.string().optional(),
});

// Update não permite reparentar (mudar de módulo): omite `module`.
const updateRoutineSchema = createRoutineSchema.omit({ module: true }).partial();

export async function routineRoutes(app: FastifyInstance) {
  // Todas as rotas de rotina exigem autenticação.
  app.addHook('onRequest', app.authenticate);

  // GET /api/routines (filtro opcional ?moduleId=)
  app.get('/', async (req) => {
    const { moduleId } = req.query as { moduleId?: string };
    return routineService.list({ companyId: req.auth.companyId, moduleId });
  });

  // POST /api/routines
  app.post('/', async (req, reply) => {
    const body = createRoutineSchema.parse(req.body);
    const routine = await routineService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(routine);
  });

  // GET /api/routines/:id
  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const routine = await routineService.get(id, req.auth.companyId);
    if (!routine) return reply.code(404).send({ error: 'Rotina não encontrada' });
    return routine;
  });

  // PATCH /api/routines/:id
  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateRoutineSchema.parse(req.body);
    const routine = await routineService.update(id, req.auth.companyId, body);
    if (!routine) return reply.code(404).send({ error: 'Rotina não encontrada' });
    return routine;
  });

  // DELETE /api/routines/:id (soft delete)
  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await routineService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Rotina não encontrada' });
    return reply.code(204).send();
  });
}
