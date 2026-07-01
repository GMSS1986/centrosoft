import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { questionnaireApi, type QuestionnaireInput } from '@/services/questionnaire.service';

const KEY = ['questionnaires'];

export function useQuestionnaires() {
  return useQuery({ queryKey: KEY, queryFn: () => questionnaireApi.list() });
}

export function useQuestionnaire(id: string) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => questionnaireApi.get(id), enabled: !!id });
}

export function useCreateQuestionnaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: QuestionnaireInput) => questionnaireApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateQuestionnaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<QuestionnaireInput> }) => questionnaireApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteQuestionnaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => questionnaireApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function usePublishQuestionnaire() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => questionnaireApi.publish(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
