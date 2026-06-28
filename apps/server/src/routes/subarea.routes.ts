import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { subareaService } from '../services/subarea.service.js';

const createSubareaSchema = z.object({
  module: z.string().min(1),
  code: z.string().min(1),
  name: z.string().min(1),
  order: z.number().optional(),
});

// Update não permite reparentar (mudar de módulo): omite `module`.
const updateSubareaSchema = createSubareaSchema.omit({ module: true }).partial();

export async function subareaRoutes(app: FastifyInstance) {
  // Todas as rotas de subárea exigem autenticação.
  app.addHook('onRequest', app.authenticate);

  // GET /api/subareas (filtro opcional ?moduleId=)
  app.get('/', async (req) => {
    const { moduleId } = req.query as { moduleId?: string };
    return subareaService.list({ companyId: req.auth.companyId, moduleId });
  });

  // POST /api/subareas
  app.post('/', async (req, reply) => {
    const body = createSubareaSchema.parse(req.body);
    const sub = await subareaService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(sub);
  });

  // GET /api/subareas/:id
  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const sub = await subareaService.get(id, req.auth.companyId);
    if (!sub) return reply.code(404).send({ error: 'Subárea não encontrada' });
    return sub;
  });

  // PATCH /api/subareas/:id
  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateSubareaSchema.parse(req.body);
    const sub = await subareaService.update(id, req.auth.companyId, body);
    if (!sub) return reply.code(404).send({ error: 'Subárea não encontrada' });
    return sub;
  });

  // DELETE /api/subareas/:id (soft delete)
  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await subareaService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Subárea não encontrada' });
    return reply.code(204).send();
  });
}
