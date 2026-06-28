import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { moduleService } from '../services/module.service.js';

const createModuleSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  functionalArea: z.string().optional(),
  prereqs: z.array(z.string()).optional(),
});

const updateModuleSchema = createModuleSchema.partial();

export async function moduleRoutes(app: FastifyInstance) {
  // Todas as rotas de módulo exigem autenticação.
  app.addHook('onRequest', app.authenticate);

  // GET /api/modules
  app.get('/', async (req) => {
    return moduleService.list(req.auth.companyId);
  });

  // POST /api/modules
  app.post('/', async (req, reply) => {
    const body = createModuleSchema.parse(req.body);
    const mod = await moduleService.create({ ...body, companyId: req.auth.companyId });
    return reply.code(201).send(mod);
  });

  // GET /api/modules/:id
  app.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const mod = await moduleService.get(id, req.auth.companyId);
    if (!mod) return reply.code(404).send({ error: 'Módulo não encontrado' });
    return mod;
  });

  // PATCH /api/modules/:id
  app.patch('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = updateModuleSchema.parse(req.body);
    const mod = await moduleService.update(id, req.auth.companyId, body);
    if (!mod) return reply.code(404).send({ error: 'Módulo não encontrado' });
    return mod;
  });

  // DELETE /api/modules/:id (soft delete)
  app.delete('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const ok = await moduleService.remove(id, req.auth.companyId);
    if (!ok) return reply.code(404).send({ error: 'Módulo não encontrado' });
    return reply.code(204).send();
  });
}
