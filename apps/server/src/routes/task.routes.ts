import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { taskService } from '../services/task.service.js';

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['todo', 'doing', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});

const updateTaskSchema = createTaskSchema.partial();

export async function taskRoutes(app: FastifyInstance) {
  // Todas as rotas de task exigem autenticação.
  app.addHook('onRequest', app.authenticate);

  // GET /api/tasks
  app.get('/', async (req) => {
    const { status } = req.query as { status?: 'todo' | 'doing' | 'done' };
    return taskService.list({ companyId: req.auth.companyId, status });
  });

  // POST /api/tasks
  app.post('/', async (req, reply) => {
    const body = createTaskSchema.parse(req.body);
    const task = await taskService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(task);
  });

  // GET /api/tasks/:id
  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const task = await taskService.get(id, req.auth.companyId);
    if (!task) return reply.code(404).send({ error: 'Tarefa não encontrada' });
    return task;
  });

  // PATCH /api/tasks/:id
  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateTaskSchema.parse(req.body);
    const task = await taskService.update(id, req.auth.companyId, body);
    if (!task) return reply.code(404).send({ error: 'Tarefa não encontrada' });
    return task;
  });

  // DELETE /api/tasks/:id (soft delete)
  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await taskService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Tarefa não encontrada' });
    return reply.code(204).send();
  });
}
