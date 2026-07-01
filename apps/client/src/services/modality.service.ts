import { api } from './api';
import type { ModalityDTO } from '@app/shared';

export interface ModalityInput {
  name: string;
  description?: string;
  modules?: string[];
  targetProfile?: string;
}

export const modalityApi = {
  async list(): Promise<ModalityDTO[]> {
    const { data } = await api.get<ModalityDTO[]>('/modalities');
    return data;
  },
  async get(id: string): Promise<ModalityDTO> {
    const { data } = await api.get<ModalityDTO>(`/modalities/${id}`);
    return data;
  },
  async create(input: ModalityInput): Promise<ModalityDTO> {
    const { data } = await api.post<ModalityDTO>('/modalities', input);
    return data;
  },
  async update(id: string, input: Partial<ModalityInput>): Promise<ModalityDTO> {
    const { data } = await api.patch<ModalityDTO>(`/modalities/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/modalities/${id}`);
  },
};
