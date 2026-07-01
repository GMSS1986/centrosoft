import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { opportunityApi, type OpportunityInput } from '@/services/opportunity.service';

const KEY = ['opportunities'];

export function useOpportunities() {
  return useQuery({ queryKey: KEY, queryFn: () => opportunityApi.list() });
}

export function useOpportunity(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => opportunityApi.get(id), enabled: !!id });
}

export function useCreateOpportunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: OpportunityInput) => opportunityApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateOpportunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<OpportunityInput> }) => opportunityApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteOpportunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => opportunityApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
