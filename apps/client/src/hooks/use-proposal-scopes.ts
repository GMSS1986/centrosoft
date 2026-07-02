import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { proposalScopeApi, type ProposalScopeInput } from '@/services/proposal-scope.service';

const KEY = ['proposal-scopes'];

export function useProposalScopes(opportunityId: string) {
  return useQuery({
    queryKey: [...KEY, opportunityId],
    queryFn: () => proposalScopeApi.list(opportunityId),
    enabled: !!opportunityId,
  });
}

export function useCreateProposalScope() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProposalScopeInput) => proposalScopeApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateProposalScope() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<Omit<ProposalScopeInput, 'opportunityId'>> }) =>
      proposalScopeApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useRecalculateProposalScope() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => proposalScopeApi.recalculate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useGenerateProposalScope() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => proposalScopeApi.generate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

// Baixa o PDF (blob) e dispara o download no navegador.
export function useDownloadProposalPdf() {
  return useMutation({
    mutationFn: ({ id }: { id: string; filename: string }) => proposalScopeApi.pdf(id),
    onSuccess: (blob, { filename }) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    },
  });
}

export function useDeleteProposalScope() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => proposalScopeApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
