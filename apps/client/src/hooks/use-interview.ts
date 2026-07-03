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

// Perguntas do questionário + estado de resposta (F6c — formulário objetivo das perguntas closed).
export function useInterviewQuestions(opportunityId: string) {
  return useQuery({
    queryKey: ['interview-questions', opportunityId],
    queryFn: () => interviewApi.listQuestions(opportunityId),
    enabled: !!opportunityId,
    retry: false,
  });
}

// Captura determinística de uma resposta closed (sem LLM); invalida perguntas + escopo (auto-preço).
export function useSaveAnswer(opportunityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ questionId, value }: { questionId: string; value: string }) =>
      interviewApi.saveAnswer(opportunityId, questionId, value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['interview-questions', opportunityId] });
      qc.invalidateQueries({ queryKey: ['proposal-scopes'] }); // escopo sincroniza sozinho no backend
    },
  });
}

// Anexa um arquivo a uma pergunta (F6c); invalida a lista de perguntas.
export function useUploadAttachment(opportunityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ questionId, file }: { questionId: string; file: File }) =>
      interviewApi.uploadAttachment(opportunityId, questionId, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['interview-questions', opportunityId] }),
  });
}

// Remove um anexo; invalida a lista de perguntas.
export function useDeleteAttachment(opportunityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => interviewApi.deleteAttachment(opportunityId, key),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['interview-questions', opportunityId] }),
  });
}
