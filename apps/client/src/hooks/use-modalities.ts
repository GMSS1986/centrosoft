import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { modalityApi, type ModalityInput } from '@/services/modality.service';

const KEY = ['modalities'];

export function useModalities() {
  return useQuery({ queryKey: KEY, queryFn: () => modalityApi.list() });
}

export function useModality(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => modalityApi.get(id), enabled: !!id });
}

export function useCreateModality() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ModalityInput) => modalityApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateModality() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ModalityInput> }) => modalityApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteModality() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => modalityApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
