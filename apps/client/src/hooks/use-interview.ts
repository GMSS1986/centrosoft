import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewApi } from '@/services/interview.service';

// Estado da entrevista (transcript + custo). retry:false — um 400 (sem questionário publicado)
// deve aparecer para o usuário, não re-tentar.
export function useInterview(opportunityId: string) {
  return useQuery({
    queryKey: ['interview', opportunityId],
    queryFn: () => interviewApi.get(opportunityId),
    enabled: !!opportunityId,
    retry: false,
  });
}

// Monta o escopo pelas respostas capturadas (F6b determinístico); invalida a lista de escopos.
export function useBuildScope() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (opportunityId: string) => interviewApi.buildScope(opportunityId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['proposal-scopes'] }),
  });
}

// Refina o escopo com o agente LLM precificador (F6b); invalida escopos + estado da entrevista (custo).
export function useRefineScope() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (opportunityId: string) => interviewApi.priceScope(opportunityId),
    onSuccess: (_data, opportunityId) => {
      qc.invalidateQueries({ queryKey: ['proposal-scopes'] });
      qc.invalidateQueries({ queryKey: ['interview', opportunityId] });
    },
  });
}
