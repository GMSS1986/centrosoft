import { api } from './api';
import type { SubareaDTO } from '@app/shared';

export interface SubareaInput {
  module: string;
  code: string;
  name: string;
  order?: number;
}

export const subareaApi = {
  async list(moduleId?: string): Promise<SubareaDTO[]> {
    const { data } = await api.get<SubareaDTO[]>('/subareas', { params: { moduleId } });
    return data;
  },
  async get(id: string): Promise<SubareaDTO> {
    const { data } = await api.get<SubareaDTO>(`/subareas/${id}`);
    return data;
  },
  async create(input: SubareaInput): Promise<SubareaDTO> {
    const { data } = await api.post<SubareaDTO>('/subareas', input);
    return data;
  },
  async update(id: string, input: Partial<SubareaInput>): Promise<SubareaDTO> {
    const { data } = await api.patch<SubareaDTO>(`/subareas/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/subareas/${id}`);
  },
};
