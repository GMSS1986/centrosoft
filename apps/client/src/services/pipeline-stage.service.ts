import { api } from './api';
import type { PipelineStageDTO } from '@app/shared';

export interface PipelineStageInput {
  name: string;
  isWon?: boolean;
  isLost?: boolean;
}

export const pipelineStageApi = {
  async list(): Promise<PipelineStageDTO[]> {
    const { data } = await api.get<PipelineStageDTO[]>('/pipeline-stages');
    return data;
  },
  async create(input: PipelineStageInput): Promise<PipelineStageDTO> {
    const { data } = await api.post<PipelineStageDTO>('/pipeline-stages', input);
    return data;
  },
  async update(id: string, input: Partial<PipelineStageInput> & { order?: number }): Promise<PipelineStageDTO> {
    const { data } = await api.patch<PipelineStageDTO>(`/pipeline-stages/${id}`, input);
    return data;
  },
  async reorder(ids: string[]): Promise<PipelineStageDTO[]> {
    const { data } = await api.post<PipelineStageDTO[]>('/pipeline-stages/reorder', { ids });
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/pipeline-stages/${id}`);
  },
};
