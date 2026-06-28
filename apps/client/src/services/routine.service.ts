import { api } from './api';
import type { RoutineDTO, Complexity } from '@app/shared';

export interface RoutineInput {
  subarea: string;
  code: string;
  name: string;
  paramHours?: number;
  trainHours?: number;
  complexity?: Complexity;
  implNotes?: string;
}

export const routineApi = {
  async list(subareaId?: string): Promise<RoutineDTO[]> {
    const { data } = await api.get<RoutineDTO[]>('/routines', { params: { subareaId } });
    return data;
  },
  async get(id: string): Promise<RoutineDTO> {
    const { data } = await api.get<RoutineDTO>(`/routines/${id}`);
    return data;
  },
  async create(input: RoutineInput): Promise<RoutineDTO> {
    const { data } = await api.post<RoutineDTO>('/routines', input);
    return data;
  },
  async update(id: string, input: Partial<RoutineInput>): Promise<RoutineDTO> {
    const { data } = await api.patch<RoutineDTO>(`/routines/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/routines/${id}`);
  },
};
