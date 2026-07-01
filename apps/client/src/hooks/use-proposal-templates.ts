import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { TemplateKind } from '@app/shared';
import { proposalTemplateApi, type ProposalTemplateInput } from '@/services/proposal-template.service';

const KEY = ['proposal-templates'];

export function useProposalTemplates(kind?: TemplateKind) {
  return useQuery({
    queryKey: [...KEY, { kind: kind ?? null }],
    queryFn: () => proposalTemplateApi.list(kind),
  });
}

export function useProposalTemplate(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => proposalTemplateApi.get(id), enabled: !!id });
}

export function useCreateProposalTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProposalTemplateInput) => proposalTemplateApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateProposalTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ProposalTemplateInput> }) =>
      proposalTemplateApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useFinalizeProposalTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => proposalTemplateApi.finalize(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteProposalTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => proposalTemplateApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
