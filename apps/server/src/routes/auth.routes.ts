import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authService } from '../services/auth.service.js';
import { signToken } from '../plugins/auth.js';

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  companyName: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function authRoutes(app: FastifyInstance) {
  // POST /api/auth/register — cria company + admin e já devolve token
  app.post('/register', async (req, reply) => {
    const body = registerSchema.parse(req.body);
    const user = await authService.register(body);
    const token = signToken({ userId: user._id, companyId: user.company, role: user.role });
    return reply.code(201).send({ token, user });
  });

  // POST /api/auth/login
  app.post('/login', async (req, reply) => {
    const body = loginSchema.parse(req.body);
    const user = await authService.login(body);
    const token = signToken({ userId: user._id, companyId: user.company, role: user.role });
    return reply.send({ token, user });
  });

  // GET /api/auth/me — exige token
  app.get('/me', { onRequest: [app.authenticate] }, async (req) => {
    return authService.me(req.auth.userId);
  });
}
