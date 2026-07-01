import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { proposalTemplateService } from '../services/proposal-template.service.js';

const createTemplateSchema = z.object({
  kind: z.enum(['premissas', 'nao_escopo', 'cliente_padrao']),
  title: z.string().min(1),
  body: z.string().optional(),
});

const updateTemplateSchema = z.object({
  title: z.string().min(1).optional(),
  body: z.string().optional(),
});

const listQuerySchema = z.object({
  kind: z.enum(['premissas', 'nao_escopo', 'cliente_padrao']).optional(),
});

export async function proposalTemplateRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => {
    const { kind } = listQuerySchema.parse(req.query);
    return proposalTemplateService.list({ companyId: req.auth.companyId, kind });
  });

  app.post('/', async (req, reply) => {
    const body = createTemplateSchema.parse(req.body);
    const tpl = await proposalTemplateService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(tpl);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const tpl = await proposalTemplateService.get(id, req.auth.companyId);
    if (!tpl) return reply.code(404).send({ error: 'Template não encontrado' });
    return tpl;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateTemplateSchema.parse(req.body);
    const tpl = await proposalTemplateService.update(id, req.auth.companyId, body);
    if (!tpl) return reply.code(404).send({ error: 'Template não encontrado' });
    return tpl;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await proposalTemplateService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Template não encontrado' });
    return reply.code(204).send();
  });

  // POST /api/proposal-templates/:id/finalize — trava a versão (imutável) e torna vigente.
  app.post('/:id/finalize', async (req, reply) => {
    const { id } = req.params as { id: string };
    const tpl = await proposalTemplateService.finalize(id, req.auth.companyId);
    if (!tpl) return reply.code(404).send({ error: 'Template não encontrado' });
    return tpl;
  });
}
