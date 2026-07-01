import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { clientUnitService } from '../services/client-unit.service.js';

const segmentEnum = z.enum(['industria', 'comercio', 'distribuidora', 'servicos']);
const taxRegimeEnum = z.enum(['simples', 'presumido', 'real']);

const createClientUnitSchema = z.object({
  opportunityId: z.string().min(1),
  cnpj: z.string().optional(),
  ie: z.string().optional(),
  uf: z.string().optional(),
  segment: segmentEnum.optional(),
  taxRegime: taxRegimeEnum.optional(),
});

const updateClientUnitSchema = z.object({
  cnpj: z.string().optional(),
  ie: z.string().optional(),
  uf: z.string().optional(),
  segment: segmentEnum.optional(),
  taxRegime: taxRegimeEnum.optional(),
});

const listQuerySchema = z.object({ opportunityId: z.string().min(1) });

export async function clientUnitRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  // Lista sempre escopada a uma oportunidade (?opportunityId=).
  app.get('/', async (req) => {
    const { opportunityId } = listQuerySchema.parse(req.query);
    return clientUnitService.list(req.auth.companyId, opportunityId);
  });

  app.post('/', async (req, reply) => {
    const body = createClientUnitSchema.parse(req.body);
    const unit = await clientUnitService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(unit);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const unit = await clientUnitService.get(id, req.auth.companyId);
    if (!unit) return reply.code(404).send({ error: 'Unidade não encontrada' });
    return unit;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateClientUnitSchema.parse(req.body);
    const unit = await clientUnitService.update(id, req.auth.companyId, body);
    if (!unit) return reply.code(404).send({ error: 'Unidade não encontrada' });
    return unit;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await clientUnitService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Unidade não encontrada' });
    return reply.code(204).send();
  });
}
