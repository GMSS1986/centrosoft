import { api } from './api';
import type { TaskDTO, TaskStatus, TaskPriority } from '@app/shared';

export interface TaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}

export const taskApi = {
  async list(status?: TaskStatus): Promise<TaskDTO[]> {
    const { data } = await api.get<TaskDTO[]>('/tasks', { params: { status } });
    return data;
  },
  async get(id: string): Promise<TaskDTO> {
    const { data } = await api.get<TaskDTO>(`/tasks/${id}`);
    return data;
  },
  async create(input: TaskInput): Promise<TaskDTO> {
    const { data } = await api.post<TaskDTO>('/tasks', input);
    return data;
  },
  async update(id: string, input: Partial<TaskInput>): Promise<TaskDTO> {
    const { data } = await api.patch<TaskDTO>(`/tasks/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};
