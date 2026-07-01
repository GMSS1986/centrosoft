import { api } from './api';
import type { MultiplierDTO } from '@app/shared';

export interface MultiplierInput {
  name: string;
  factor?: number;
  condition?: string;
  active?: boolean;
}

export const multiplierApi = {
  async list(): Promise<MultiplierDTO[]> {
    const { data } = await api.get<MultiplierDTO[]>('/multipliers');
    return data;
  },
  async get(id: string): Promise<MultiplierDTO> {
    const { data } = await api.get<MultiplierDTO>(`/multipliers/${id}`);
    return data;
  },
  async create(input: MultiplierInput): Promise<MultiplierDTO> {
    const { data } = await api.post<MultiplierDTO>('/multipliers', input);
    return data;
  },
  async update(id: string, input: Partial<MultiplierInput>): Promise<MultiplierDTO> {
    const { data } = await api.patch<MultiplierDTO>(`/multipliers/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/multipliers/${id}`);
  },
};
