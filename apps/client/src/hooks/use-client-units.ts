import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientUnitApi, type ClientUnitInput } from '@/services/client-unit.service';

const KEY = ['client-units'];

export function useClientUnits(opportunityId: string) {
  return useQuery({
    queryKey: [...KEY, opportunityId],
    queryFn: () => clientUnitApi.list(opportunityId),
    enabled: !!opportunityId,
  });
}

export function useCreateClientUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ClientUnitInput) => clientUnitApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateClientUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<Omit<ClientUnitInput, 'opportunityId'>> }) =>
      clientUnitApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteClientUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clientUnitApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
