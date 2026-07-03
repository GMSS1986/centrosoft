import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Check, ListChecks } from 'lucide-react';
import type { InterviewQuestionDTO } from '@app/shared';
import { useInterviewQuestions, useSaveAnswer } from '@/hooks/use-interview';

// Formulário objetivo (F6c): perguntas `closed` capturadas de forma determinística — gravam a
// resposta direto (sem LLM, sem custo). Perguntas consultivas continuam pela conversa.
export function ClosedQuestionsPanel({ opportunityId }: { opportunityId: string }) {
  const { t } = useTranslation();
  const { data: questions = [] } = useInterviewQuestions(opportunityId);
  const closed = questions.filter((q) => q.type === 'closed');

  if (!closed.length) return null;

  return (
    <div className="mb-4 flex flex-col gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-2">
        <ListChecks className="h-4 w-4 text-[var(--accent)]" />
        <h2 className="text-[0.9375rem] font-semibold text-[var(--text-primary)]">{t('interview.objectiveTitle')}</h2>
      </div>
      <p className="text-[0.75rem] text-[var(--text-muted)]">{t('interview.objectiveHint')}</p>
      <div className="flex flex-col gap-3">
        {closed.map((q) => (
          <ClosedQuestionRow key={q.questionId} opportunityId={opportunityId} question={q} />
        ))}
      </div>
    </div>
  );
}

function ClosedQuestionRow({ opportunityId, question }: { opportunityId: string; question: InterviewQuestionDTO }) {
  const { t } = useTranslation();
  const [value, setValue] = useState(typeof question.value === 'string' ? question.value : '');
  const save = useSaveAnswer(opportunityId);

  const submit = () => {
    if (!value.trim() || save.isPending) return;
    save.mutate(
      { questionId: question.questionId, value: value.trim() },
      {
        onSuccess: () => toast.success(t('interview.answerSaved')),
        onError: () => toast.error(t('common.error')),
      },
    );
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1.5 text-[0.8125rem] text-[var(--text-primary)]">
        {question.answered && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
        {question.text}
      </label>
      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={t('interview.answerPlaceholder')}
          className="flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-[0.8125rem] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
        />
        <button
          onClick={submit}
          disabled={!value.trim() || save.isPending}
          className="rounded-[8px] bg-[var(--accent)] px-3 py-1.5 text-[0.75rem] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {t('interview.save')}
        </button>
      </div>
    </div>
  );
}
