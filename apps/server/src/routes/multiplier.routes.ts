import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { multiplierService } from '../services/multiplier.service.js';

const createMultiplierSchema = z.object({
  name: z.string().min(1),
  factor: z.number().optional(),
  condition: z.string().optional(),
  active: z.boolean().optional(),
});

const updateMultiplierSchema = createMultiplierSchema.partial();

export async function multiplierRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => multiplierService.list(req.auth.companyId));

  app.post('/', async (req, reply) => {
    const body = createMultiplierSchema.parse(req.body);
    const m = await multiplierService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(m);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const m = await multiplierService.get(id, req.auth.companyId);
    if (!m) return reply.code(404).send({ error: 'Multiplicador não encontrado' });
    return m;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateMultiplierSchema.parse(req.body);
    const m = await multiplierService.update(id, req.auth.companyId, body);
    if (!m) return reply.code(404).send({ error: 'Multiplicador não encontrado' });
    return m;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await multiplierService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Multiplicador não encontrado' });
    return reply.code(204).send();
  });
}
