import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { opportunityService } from '../services/opportunity.service.js';

const createOpportunitySchema = z.object({
  clientName: z.string().min(1),
  stageId: z.string().min(1),
});

const updateOpportunitySchema = z.object({
  clientName: z.string().min(1).optional(),
  stageId: z.string().min(1).optional(),
});

export async function opportunityRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => opportunityService.list(req.auth.companyId));

  app.post('/', async (req, reply) => {
    const body = createOpportunitySchema.parse(req.body);
    const opp = await opportunityService.create({
      ...body,
      companyId: req.auth.companyId,
      ownerId: req.auth.userId,
    });
    return reply.code(201).send(opp);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const opp = await opportunityService.get(id, req.auth.companyId);
    if (!opp) return reply.code(404).send({ error: 'Oportunidade não encontrada' });
    return opp;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateOpportunitySchema.parse(req.body);
    const opp = await opportunityService.update(id, req.auth.companyId, body);
    if (!opp) return reply.code(404).send({ error: 'Oportunidade não encontrada' });
    return opp;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await opportunityService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Oportunidade não encontrada' });
    return reply.code(204).send();
  });
}
