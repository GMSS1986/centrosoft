import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { questionnaireService } from '../services/questionnaire.service.js';

const createQuestionnaireSchema = z.object({
  name: z.string().min(1),
  questions: z.array(z.string()).optional(),
  profileFilter: z.string().optional(),
  conditionalLogic: z.unknown().optional(),
});

const updateQuestionnaireSchema = createQuestionnaireSchema.partial();

export async function questionnaireRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => questionnaireService.list(req.auth.companyId));

  app.post('/', async (req, reply) => {
    const body = createQuestionnaireSchema.parse(req.body);
    const q = await questionnaireService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(q);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const q = await questionnaireService.get(id, req.auth.companyId);
    if (!q) return reply.code(404).send({ error: 'Questionário não encontrado' });
    return q;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateQuestionnaireSchema.parse(req.body);
    const q = await questionnaireService.update(id, req.auth.companyId, body);
    if (!q) return reply.code(404).send({ error: 'Questionário não encontrado' });
    return q;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await questionnaireService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Questionário não encontrado' });
    return reply.code(204).send();
  });

  // POST /api/questionnaires/:id/publish — congela uma versão imutável.
  app.post('/:id/publish', async (req, reply) => {
    const { id } = req.params as { id: string };
    const published = await questionnaireService.publish(id, req.auth.companyId);
    if (!published) return reply.code(404).send({ error: 'Questionário não encontrado' });
    return reply.code(201).send(published);
  });
}
