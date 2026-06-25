import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi, type TaskInput } from '@/services/task.service';
import type { TaskStatus } from '@app/shared';

const KEY = ['tasks'];

export function useTasks(status?: TaskStatus) {
  return useQuery({ queryKey: [...KEY, status ?? 'all'], queryFn: () => taskApi.list(status) });
}

export function useTask(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => taskApi.get(id), enabled: !!id });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskInput) => taskApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TaskInput> }) => taskApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
