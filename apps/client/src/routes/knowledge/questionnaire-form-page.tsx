import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import {
  useQuestionnaire,
  useCreateQuestionnaire,
  useUpdateQuestionnaire,
  usePublishQuestionnaire,
} from '@/hooks/use-questionnaires';
import { QuestionnaireForm } from '@/components/knowledge/questionnaire-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

export function QuestionnaireFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: q, isLoading } = useQuestionnaire(id ?? '');
  const createQuestionnaire = useCreateQuestionnaire();
  const updateQuestionnaire = useUpdateQuestionnaire();
  const publishQuestionnaire = usePublishQuestionnaire();
  const [confirmPublish, setConfirmPublish] = useState(false);
  const back = '/knowledge/questionnaires';

  if (isEdit && isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));
  const published = q?.status === 'published';

  // Versão publicada = imutável → visão somente leitura do snapshot.
  if (isEdit && published && q) {
    return (
      <div>
        <FormPageHeader
          eyebrow={`${t('knowledge.questionnaires')} · v${q.version}`}
          title={q.name}
          backLabel={t('common.back')}
          onBack={() => navigate(back)}
        />
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
          <p className="mb-4 text-[0.8125rem] text-[var(--text-muted)]">{t('knowledge.publishedReadonly')}</p>
          <ol className="space-y-2">
            {q.questionsSnapshot.map((s, i) => (
              <li key={i} className="flex gap-3 rounded-[8px] border border-[var(--border-light)] px-4 py-3">
                <span className="text-[0.8125rem] font-semibold text-[var(--text-muted)]">{i + 1}.</span>
                <span className="flex-1 text-[0.875rem] text-[var(--text-primary)]">{s.text}</span>
                <span className="text-[0.75rem] text-[var(--text-muted)]">{t(`knowledge.type${s.type === 'closed' ? 'Closed' : 'Consultative'}`)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div>
      <FormPageHeader
        eyebrow={t('knowledge.questionnaires')}
        title={isEdit ? t('knowledge.editQuestionnaire') : t('knowledge.newQuestionnaire')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
        action={isEdit ? { label: t('knowledge.publish'), icon: Send, onClick: () => setConfirmPublish(true) } : undefined}
      />
      <QuestionnaireForm
        initial={isEdit ? q : undefined}
        isPending={createQuestionnaire.isPending || updateQuestionnaire.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('knowledge.savedQuestionnaire'));
            navigate(back);
          };
          if (isEdit) updateQuestionnaire.mutate({ id: id!, input }, { onSuccess, onError });
          else createQuestionnaire.mutate(input, { onSuccess, onError });
        }}
      />

      <ConfirmDialog
        open={confirmPublish}
        title={t('knowledge.publishTitle')}
        message={t('knowledge.publishConfirm')}
        confirmLabel={t('knowledge.publish')}
        isPending={publishQuestionnaire.isPending}
        onConfirm={() => {
          if (id) {
            publishQuestionnaire.mutate(id, {
              onSuccess: (v) => {
                toast.success(t('knowledge.publishedToast', { version: v.version }));
                navigate(back);
              },
              onError,
            });
          }
          setConfirmPublish(false);
        }}
        onCancel={() => setConfirmPublish(false)}
      />
    </div>
  );
}
