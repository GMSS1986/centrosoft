import { api } from './api';
import type { ProposalScopeDTO } from '@app/shared';

export interface ProposalScopeInput {
  opportunityId: string;
  name: string;
  routineIds?: string[];
  multiplierIds?: string[];
}

export const proposalScopeApi = {
  async list(opportunityId: string): Promise<ProposalScopeDTO[]> {
    const { data } = await api.get<ProposalScopeDTO[]>('/proposal-scopes', { params: { opportunityId } });
    return data;
  },
  async get(id: string): Promise<ProposalScopeDTO> {
    const { data } = await api.get<ProposalScopeDTO>(`/proposal-scopes/${id}`);
    return data;
  },
  async create(input: ProposalScopeInput): Promise<ProposalScopeDTO> {
    const { data } = await api.post<ProposalScopeDTO>('/proposal-scopes', input);
    return data;
  },
  async update(id: string, input: Partial<Omit<ProposalScopeInput, 'opportunityId'>>): Promise<ProposalScopeDTO> {
    const { data } = await api.patch<ProposalScopeDTO>(`/proposal-scopes/${id}`, input);
    return data;
  },
  async recalculate(id: string): Promise<ProposalScopeDTO> {
    const { data } = await api.post<ProposalScopeDTO>(`/proposal-scopes/${id}/recalculate`);
    return data;
  },
  async generate(id: string): Promise<ProposalScopeDTO> {
    const { data } = await api.post<ProposalScopeDTO>(`/proposal-scopes/${id}/generate`);
    return data;
  },
  async pdf(id: string): Promise<Blob> {
    const { data } = await api.post(`/proposal-scopes/${id}/pdf`, undefined, { responseType: 'blob' });
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/proposal-scopes/${id}`);
  },
};
