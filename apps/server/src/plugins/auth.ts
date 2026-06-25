import fp from 'fastify-plugin';
import jwt from 'jsonwebtoken';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AuthUser } from '@app/shared';
import { env } from '../config/env.js';

// Decora req.auth a partir do JWT (Bearer). Rotas chamam via:
//   app.addHook('onRequest', app.authenticate)
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    auth: AuthUser;
  }
}

export const authPlugin = fp(async (app) => {
  app.decorate('authenticate', async (req: FastifyRequest, reply: FastifyReply) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return reply.code(401).send({ error: 'Token ausente' });
    }
    try {
      const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as AuthUser;
      req.auth = { userId: payload.userId, companyId: payload.companyId, role: payload.role };
    } catch {
      return reply.code(401).send({ error: 'Token inválido' });
    }
  });
});

export function signToken(user: AuthUser): string {
  return jwt.sign(user, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
}
