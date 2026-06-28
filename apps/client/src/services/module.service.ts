import { api } from './api';
import type { ModuleDTO } from '@app/shared';

export interface ModuleInput {
  name: string;
  code?: string;
  functionalArea?: string;
  prereqs?: string[];
}

export const moduleApi = {
  async list(): Promise<ModuleDTO[]> {
    const { data } = await api.get<ModuleDTO[]>('/modules');
    return data;
  },
  async get(id: string): Promise<ModuleDTO> {
    const { data } = await api.get<ModuleDTO>(`/modules/${id}`);
    return data;
  },
  async create(input: ModuleInput): Promise<ModuleDTO> {
    const { data } = await api.post<ModuleDTO>('/modules', input);
    return data;
  },
  async update(id: string, input: Partial<ModuleInput>): Promise<ModuleDTO> {
    const { data } = await api.patch<ModuleDTO>(`/modules/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/modules/${id}`);
  },
};
