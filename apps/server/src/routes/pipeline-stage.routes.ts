import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { pipelineStageService } from '../services/pipeline-stage.service.js';

const createStageSchema = z.object({
  name: z.string().min(1),
  isWon: z.boolean().optional(),
  isLost: z.boolean().optional(),
});

const updateStageSchema = z.object({
  name: z.string().min(1).optional(),
  order: z.number().optional(),
  isWon: z.boolean().optional(),
  isLost: z.boolean().optional(),
});

const reorderSchema = z.object({ ids: z.array(z.string()) });

export async function pipelineStageRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => pipelineStageService.list(req.auth.companyId));

  app.post('/', async (req, reply) => {
    const body = createStageSchema.parse(req.body);
    const stage = await pipelineStageService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(stage);
  });

  // POST /api/pipeline-stages/reorder — aplica a ordem recebida (drag-and-drop do Kanban).
  app.post('/reorder', async (req) => {
    const { ids } = reorderSchema.parse(req.body);
    return pipelineStageService.reorder(req.auth.companyId, ids);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const stage = await pipelineStageService.get(id, req.auth.companyId);
    if (!stage) return reply.code(404).send({ error: 'Etapa não encontrada' });
    return stage;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateStageSchema.parse(req.body);
    const stage = await pipelineStageService.update(id, req.auth.companyId, body);
    if (!stage) return reply.code(404).send({ error: 'Etapa não encontrada' });
    return stage;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await pipelineStageService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Etapa não encontrada' });
    return reply.code(204).send();
  });
}
