import { api } from './api';
import type { OpportunityDTO } from '@app/shared';

export interface OpportunityInput {
  clientName: string;
  stageId: string;
}

export const opportunityApi = {
  async list(): Promise<OpportunityDTO[]> {
    const { data } = await api.get<OpportunityDTO[]>('/opportunities');
    return data;
  },
  async get(id: string): Promise<OpportunityDTO> {
    const { data } = await api.get<OpportunityDTO>(`/opportunities/${id}`);
    return data;
  },
  async create(input: OpportunityInput): Promise<OpportunityDTO> {
    const { data } = await api.post<OpportunityDTO>('/opportunities', input);
    return data;
  },
  async update(id: string, input: Partial<OpportunityInput>): Promise<OpportunityDTO> {
    const { data } = await api.patch<OpportunityDTO>(`/opportunities/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/opportunities/${id}`);
  },
};
