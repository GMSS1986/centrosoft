import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Check, Download, ListChecks, Paperclip, X } from 'lucide-react';
import type { InterviewQuestionDTO } from '@app/shared';
import { useInterviewQuestions, useSaveAnswer, useUploadAttachment, useDeleteAttachment } from '@/hooks/use-interview';
import { interviewApi, attachmentName } from '@/services/interview.service';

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
  const upload = useUploadAttachment(opportunityId);
  const del = useDeleteAttachment(opportunityId);
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = () => {
    if (!value.trim() || save.isPending) return;
    save.mutate(
      { questionId: question.questionId, value: value.trim() },
      { onSuccess: () => toast.success(t('interview.answerSaved')), onError: () => toast.error(t('common.error')) },
    );
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    upload.mutate(
      { questionId: question.questionId, file },
      { onSuccess: () => toast.success(t('interview.attachSaved')), onError: () => toast.error(t('common.error')) },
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
        <button
          onClick={() => fileRef.current?.click()}
          disabled={upload.isPending}
          title={t('interview.attach')}
          className="rounded-[8px] border border-[var(--border)] p-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--accent)] disabled:opacity-50"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <input ref={fileRef} type="file" onChange={onPick} className="hidden" />
      </div>
      {question.attachments.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {question.attachments.map((key) => (
            <span key={key} className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-light)] px-2 py-1 text-[0.6875rem] text-[var(--text-primary)]">
              <button
                onClick={() => interviewApi.downloadAttachment(opportunityId, key, attachmentName(key)).catch(() => toast.error(t('common.error')))}
                className="inline-flex items-center gap-1 hover:text-[var(--accent)]"
                title={t('interview.download')}
              >
                <Download className="h-3 w-3" /> {attachmentName(key)}
              </button>
              <button
                onClick={() => del.mutate(key, { onError: () => toast.error(t('common.error')) })}
                title={t('interview.removeAttachment')}
                className="text-[var(--text-muted)] hover:text-[var(--danger,#dc2626)]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
