import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useQuestion, useCreateQuestion, useUpdateQuestion } from '@/hooks/use-questions';
import { QuestionForm } from '@/components/knowledge/question-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { Spinner } from '@/components/shared/spinner';

export function QuestionFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: question, isLoading } = useQuestion(id ?? '');
  const createQuestion = useCreateQuestion();
  const updateQuestion = useUpdateQuestion();
  const back = '/knowledge/questions';

  if (isEdit && isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  return (
    <div>
      <FormPageHeader
        eyebrow={t('knowledge.questionsTitle')}
        title={isEdit ? t('knowledge.editQuestion') : t('knowledge.newQuestion')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
      />
      <QuestionForm
        initial={isEdit ? question : undefined}
        isPending={createQuestion.isPending || updateQuestion.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('knowledge.savedQuestion'));
            navigate(back);
          };
          if (isEdit) updateQuestion.mutate({ id: id!, input }, { onSuccess, onError });
          else createQuestion.mutate(input, { onSuccess, onError });
        }}
      />
    </div>
  );
}
