import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { modalityService } from '../services/modality.service.js';

const createModalitySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  modules: z.array(z.string()).optional(),
  targetProfile: z.string().optional(),
});

const updateModalitySchema = createModalitySchema.partial();

export async function modalityRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => modalityService.list(req.auth.companyId));

  app.post('/', async (req, reply) => {
    const body = createModalitySchema.parse(req.body);
    const modality = await modalityService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(modality);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const modality = await modalityService.get(id, req.auth.companyId);
    if (!modality) return reply.code(404).send({ error: 'Modalidade não encontrada' });
    return modality;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateModalitySchema.parse(req.body);
    const modality = await modalityService.update(id, req.auth.companyId, body);
    if (!modality) return reply.code(404).send({ error: 'Modalidade não encontrada' });
    return modality;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await modalityService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Modalidade não encontrada' });
    return reply.code(204).send();
  });
}
