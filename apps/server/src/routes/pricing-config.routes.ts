import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { pricingConfigService } from '../services/pricing-config.service.js';

// Singleton por empresa: GET (upsert-on-read com defaults do .xlsm) + PUT (atualiza parâmetros).
const updatePricingSchema = z.object({
  hourRateConsulting: z.number().nonnegative().optional(),
  hourRateGP: z.number().nonnegative().optional(),
  gpPercent: z.number().min(0).max(1).optional(),
  unitIncrementFirst: z.number().min(0).max(1).optional(),
  unitIncrementNext: z.number().min(0).max(1).optional(),
});

export async function pricingConfigRoutes(app: FastifyInstance) {
  app.addHook('onRequest', app.authenticate);

  app.get('/', async (req) => pricingConfigService.get(req.auth.companyId));

  app.put('/', async (req) => {
    const body = updatePricingSchema.parse(req.body);
    return pricingConfigService.update(req.auth.companyId, body);
  });
}
