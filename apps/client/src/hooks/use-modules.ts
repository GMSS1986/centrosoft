import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { moduleApi, type ModuleInput } from '@/services/module.service';

const KEY = ['modules'];

export function useModules() {
  return useQuery({ queryKey: KEY, queryFn: () => moduleApi.list() });
}

export function useModule(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => moduleApi.get(id), enabled: !!id });
}

export function useCreateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ModuleInput) => moduleApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ModuleInput> }) => moduleApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => moduleApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
