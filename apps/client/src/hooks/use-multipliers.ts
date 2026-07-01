import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { multiplierApi, type MultiplierInput } from '@/services/multiplier.service';

const KEY = ['multipliers'];

export function useMultipliers() {
  return useQuery({ queryKey: KEY, queryFn: () => multiplierApi.list() });
}

export function useMultiplier(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => multiplierApi.get(id), enabled: !!id });
}

export function useCreateMultiplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: MultiplierInput) => multiplierApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateMultiplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<MultiplierInput> }) => multiplierApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteMultiplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => multiplierApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
