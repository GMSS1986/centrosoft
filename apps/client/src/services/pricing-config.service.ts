import { api } from './api';
import type { PricingConfigDTO } from '@app/shared';

export interface PricingConfigInput {
  hourRateConsulting?: number;
  hourRateGP?: number;
  gpPercent?: number;
  unitIncrementFirst?: number;
  unitIncrementNext?: number;
}

export const pricingConfigApi = {
  async get(): Promise<PricingConfigDTO> {
    const { data } = await api.get<PricingConfigDTO>('/pricing-config');
    return data;
  },
  async update(input: PricingConfigInput): Promise<PricingConfigDTO> {
    const { data } = await api.put<PricingConfigDTO>('/pricing-config', input);
    return data;
  },
};
