import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { proposalScopeService } from '../services/proposal-scope.service.js';
import { generateProposalPdf } from '../services/pdf.service.js';

// Sanitiza o nome do cliente para o filename do PDF (sem acentos/espaços/símbolos).
const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'proposta';

const createScopeSchema = z.object({
  opportunityId: z.string().min(1),
  name: z.string().min(1),
  routineIds: z.array(z.string()).optional(),
  multiplierIds: z.array(z.string()).optional(),
});

const updateScopeSchema = z.object({
  name: z.string().min(1).optional(),
  routineIds: z.array(z.string()).optional(),
  multiplierIds: z.array(z.string()).optional(),
});

export async function proposalScopeRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => {
    const { opportunityId } = req.query as { opportunityId?: string };
    return proposalScopeService.list(req.auth.companyId, opportunityId);
  });

  app.post('/', async (req, reply) => {
    const body = createScopeSchema.parse(req.body);
    const scope = await proposalScopeService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(scope);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const scope = await proposalScopeService.get(id, req.auth.companyId);
    if (!scope) return reply.code(404).send({ error: 'Proposta não encontrada' });
    return scope;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateScopeSchema.parse(req.body);
    const scope = await proposalScopeService.update(id, req.auth.companyId, body);
    if (!scope) return reply.code(404).send({ error: 'Proposta não encontrada' });
    return scope;
  });

  app.post('/:id/recalculate', async (req, reply) => {
    const { id } = req.params as { id: string };
    const scope = await proposalScopeService.recalculate(id, req.auth.companyId);
    if (!scope) return reply.code(404).send({ error: 'Proposta não encontrada' });
    return scope;
  });

  app.post('/:id/generate', async (req, reply) => {
    const { id } = req.params as { id: string };
    const scope = await proposalScopeService.generate(id, req.auth.companyId);
    if (!scope) return reply.code(404).send({ error: 'Proposta não encontrada' });
    return scope;
  });

  app.post('/:id/pdf', async (req, reply) => {
    const { id } = req.params as { id: string };
    const found = await proposalScopeService.getForPdf(id, req.auth.companyId);
    if (!found) return reply.code(404).send({ error: 'Proposta não encontrada' });
    if (found.scope.status !== 'generated') {
      return reply.code(400).send({ error: 'Gere a proposta antes de exportar o PDF' });
    }
    const pdf = await generateProposalPdf(found.scope, {
      companyName: found.companyName,
      clientName: found.clientName,
    });
    const filename = `proposta-${slugify(found.clientName)}-v${found.scope.version}.pdf`;
    reply.header('Content-Type', 'application/pdf');
    reply.header('Content-Disposition', `attachment; filename="${filename}"`);
    return reply.send(pdf);
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await proposalScopeService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Proposta não encontrada' });
    return reply.code(204).send();
  });
}
