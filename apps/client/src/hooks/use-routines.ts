import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { routineApi, type RoutineInput } from '@/services/routine.service';

const KEY = ['routines'];

export function useRoutines(moduleId?: string) {
  return useQuery({ queryKey: [...KEY, moduleId ?? 'all'], queryFn: () => routineApi.list(moduleId) });
}

export function useRoutine(id: string) {
  return useQuery({ queryKey: [...KEY, 'one', id], queryFn: () => routineApi.get(id), enabled: !!id });
}

export function useCreateRoutine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RoutineInput) => routineApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateRoutine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<RoutineInput> }) => routineApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteRoutine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => routineApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
