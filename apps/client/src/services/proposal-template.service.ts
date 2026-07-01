import { api } from './api';
import type { ProposalTemplateDTO, TemplateKind } from '@app/shared';

export interface ProposalTemplateInput {
  kind: TemplateKind;
  title: string;
  body?: string;
}

export const proposalTemplateApi = {
  async list(kind?: TemplateKind): Promise<ProposalTemplateDTO[]> {
    const { data } = await api.get<ProposalTemplateDTO[]>('/proposal-templates', {
      params: kind ? { kind } : undefined,
    });
    return data;
  },
  async get(id: string): Promise<ProposalTemplateDTO> {
    const { data } = await api.get<ProposalTemplateDTO>(`/proposal-templates/${id}`);
    return data;
  },
  async create(input: ProposalTemplateInput): Promise<ProposalTemplateDTO> {
    const { data } = await api.post<ProposalTemplateDTO>('/proposal-templates', input);
    return data;
  },
  async update(id: string, input: Partial<ProposalTemplateInput>): Promise<ProposalTemplateDTO> {
    const { data } = await api.patch<ProposalTemplateDTO>(`/proposal-templates/${id}`, input);
    return data;
  },
  async finalize(id: string): Promise<ProposalTemplateDTO> {
    const { data } = await api.post<ProposalTemplateDTO>(`/proposal-templates/${id}/finalize`);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/proposal-templates/${id}`);
  },
};
