import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subareaApi, type SubareaInput } from '@/services/subarea.service';

const KEY = ['subareas'];

export function useSubareas(moduleId?: string) {
  return useQuery({ queryKey: [...KEY, moduleId ?? 'all'], queryFn: () => subareaApi.list(moduleId) });
}

export function useSubarea(id: string) {
  return useQuery({ queryKey: [...KEY, 'one', id], queryFn: () => subareaApi.get(id), enabled: !!id });
}

export function useCreateSubarea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SubareaInput) => subareaApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateSubarea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<SubareaInput> }) => subareaApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteSubarea() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => subareaApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
