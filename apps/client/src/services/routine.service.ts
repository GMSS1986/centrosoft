import { api } from './api';
import type { RoutineDTO, Complexity, ScopeType, ImplStage, WorkLocation } from '@app/shared';

export interface RoutineInput {
  module: string;
  code: string;
  name: string;
  scopeType?: ScopeType;
  hours?: number;
  stage?: ImplStage;
  location?: WorkLocation;
  requiresUser?: boolean;
  clientResponsible?: boolean;
  complexity?: Complexity;
  implNotes?: string;
}

export const routineApi = {
  async list(moduleId?: string): Promise<RoutineDTO[]> {
    const { data } = await api.get<RoutineDTO[]>('/routines', { params: { moduleId } });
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
