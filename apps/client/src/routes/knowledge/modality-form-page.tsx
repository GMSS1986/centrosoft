import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useModality, useCreateModality, useUpdateModality } from '@/hooks/use-modalities';
import { ModalityForm } from '@/components/knowledge/modality-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { Spinner } from '@/components/shared/spinner';

export function ModalityFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: modality, isLoading } = useModality(id ?? '');
  const createModality = useCreateModality();
  const updateModality = useUpdateModality();
  const back = '/knowledge/modalities';

  if (isEdit && isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  return (
    <div>
      <FormPageHeader
        eyebrow={t('knowledge.modalities')}
        title={isEdit ? t('knowledge.editModality') : t('knowledge.newModality')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
      />
      <ModalityForm
        initial={isEdit ? modality : undefined}
        isPending={createModality.isPending || updateModality.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('knowledge.savedModality'));
            navigate(back);
          };
          if (isEdit) updateModality.mutate({ id: id!, input }, { onSuccess, onError });
          else createModality.mutate(input, { onSuccess, onError });
        }}
      />
    </div>
  );
}
