import { PricingConfig, PRICING_DEFAULTS, type IPricingConfig } from '../models/index.js';

// Service Layer: singleton por empresa. `get` faz upsert com os defaults do .xlsm no
// primeiro acesso — o motor de preço (F5) sempre encontra uma config válida.

const EDITABLE_FIELDS = [
  'hourRateConsulting',
  'hourRateGP',
  'gpPercent',
  'unitIncrementFirst',
  'unitIncrementNext',
] as const;

export const pricingConfigService = {
  // Upsert-on-read: cria semeado com os defaults reais se ainda não existir.
  async get(companyId: string): Promise<IPricingConfig> {
    return PricingConfig.findOneAndUpdate(
      { company: companyId },
      { $setOnInsert: { company: companyId, ...PRICING_DEFAULTS } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
  },

  // Atualiza só os campos numéricos editáveis; garante o doc via upsert.
  async update(companyId: string, data: Record<string, unknown>): Promise<IPricingConfig> {
    const safe: Record<string, number> = {};
    for (const key of EDITABLE_FIELDS) {
      if (typeof data[key] === 'number') safe[key] = data[key] as number;
    }
    return PricingConfig.findOneAndUpdate(
      { company: companyId },
      { $set: safe, $setOnInsert: { company: companyId } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
  },
};
