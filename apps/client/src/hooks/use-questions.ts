import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { questionApi, type QuestionInput } from '@/services/question.service';
import type { QuestionType } from '@app/shared';

const KEY = ['questions'];

export function useQuestions(type?: QuestionType) {
  return useQuery({ queryKey: [...KEY, type ?? 'all'], queryFn: () => questionApi.list(type) });
}

export function useQuestion(id: string) {
  return useQuery({ queryKey: [...KEY, 'one', id], queryFn: () => questionApi.get(id), enabled: !!id });
}

export function useCreateQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: QuestionInput) => questionApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<QuestionInput> }) => questionApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => questionApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
