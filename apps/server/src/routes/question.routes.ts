import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { questionService } from '../services/question.service.js';

const createQuestionSchema = z.object({
  text: z.string().min(1),
  type: z.enum(['closed', 'consultative']).optional(),
  applicabilityTags: z.array(z.string()).optional(),
  suggestedRoutine: z.string().nullable().optional(),
  weight: z.number().optional(),
});

const updateQuestionSchema = createQuestionSchema.partial();

export async function questionRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  // GET /api/questions (filtro opcional ?type=)
  app.get('/', async (req) => {
    const { type } = req.query as { type?: 'closed' | 'consultative' };
    return questionService.list({ companyId: req.auth.companyId, type });
  });

  app.post('/', async (req, reply) => {
    const body = createQuestionSchema.parse(req.body);
    const question = await questionService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(question);
  });

  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const question = await questionService.get(id, req.auth.companyId);
    if (!question) return reply.code(404).send({ error: 'Pergunta não encontrada' });
    return question;
  });

  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateQuestionSchema.parse(req.body);
    const question = await questionService.update(id, req.auth.companyId, body);
    if (!question) return reply.code(404).send({ error: 'Pergunta não encontrada' });
    return question;
  });

  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await questionService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Pergunta não encontrada' });
    return reply.code(204).send();
  });
}
