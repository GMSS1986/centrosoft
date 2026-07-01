import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pipelineStageApi, type PipelineStageInput } from '@/services/pipeline-stage.service';

const KEY = ['pipeline-stages'];

export function usePipelineStages() {
  return useQuery({ queryKey: KEY, queryFn: () => pipelineStageApi.list() });
}

export function useCreatePipelineStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PipelineStageInput) => pipelineStageApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdatePipelineStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<PipelineStageInput> & { order?: number } }) =>
      pipelineStageApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useReorderPipelineStages() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => pipelineStageApi.reorder(ids),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeletePipelineStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pipelineStageApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
