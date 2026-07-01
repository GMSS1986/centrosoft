import { api } from './api';
import type { QuestionnaireDTO } from '@app/shared';

export interface QuestionnaireInput {
  name: string;
  questions?: string[];
  profileFilter?: string;
  conditionalLogic?: unknown;
}

export const questionnaireApi = {
  async list(): Promise<QuestionnaireDTO[]> {
    const { data } = await api.get<QuestionnaireDTO[]>('/questionnaires');
    return data;
  },
  async get(id: string): Promise<QuestionnaireDTO> {
    const { data } = await api.get<QuestionnaireDTO>(`/questionnaires/${id}`);
    return data;
  },
  async create(input: QuestionnaireInput): Promise<QuestionnaireDTO> {
    const { data } = await api.post<QuestionnaireDTO>('/questionnaires', input);
    return data;
  },
  async update(id: string, input: Partial<QuestionnaireInput>): Promise<QuestionnaireDTO> {
    const { data } = await api.patch<QuestionnaireDTO>(`/questionnaires/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/questionnaires/${id}`);
  },
  async publish(id: string): Promise<QuestionnaireDTO> {
    const { data } = await api.post<QuestionnaireDTO>(`/questionnaires/${id}/publish`);
    return data;
  },
};
