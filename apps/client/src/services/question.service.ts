import { api } from './api';
import type { QuestionDTO, QuestionType } from '@app/shared';

export interface QuestionInput {
  text: string;
  type?: QuestionType;
  applicabilityTags?: string[];
  suggestedRoutine?: string | null;
  weight?: number;
}

export const questionApi = {
  async list(type?: QuestionType): Promise<QuestionDTO[]> {
    const { data } = await api.get<QuestionDTO[]>('/questions', { params: { type } });
    return data;
  },
  async get(id: string): Promise<QuestionDTO> {
    const { data } = await api.get<QuestionDTO>(`/questions/${id}`);
    return data;
  },
  async create(input: QuestionInput): Promise<QuestionDTO> {
    const { data } = await api.post<QuestionDTO>('/questions', input);
    return data;
  },
  async update(id: string, input: Partial<QuestionInput>): Promise<QuestionDTO> {
    const { data } = await api.patch<QuestionDTO>(`/questions/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/questions/${id}`);
  },
};
