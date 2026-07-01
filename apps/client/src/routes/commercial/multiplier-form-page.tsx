import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useMultiplier, useCreateMultiplier, useUpdateMultiplier } from '@/hooks/use-multipliers';
import { MultiplierForm } from '@/components/commercial/multiplier-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { Spinner } from '@/components/shared/spinner';

export function MultiplierFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: multiplier, isLoading } = useMultiplier(id ?? '');
  const createMultiplier = useCreateMultiplier();
  const updateMultiplier = useUpdateMultiplier();
  const back = '/commercial/multipliers';

  if (isEdit && isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  return (
    <div>
      <FormPageHeader
        eyebrow={t('commercial.multipliers')}
        title={isEdit ? t('commercial.editMultiplier') : t('commercial.newMultiplier')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
      />
      <MultiplierForm
        initial={isEdit ? multiplier : undefined}
        isPending={createMultiplier.isPending || updateMultiplier.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('commercial.savedMultiplier'));
            navigate(back);
          };
          if (isEdit) updateMultiplier.mutate({ id: id!, input }, { onSuccess, onError });
          else createMultiplier.mutate(input, { onSuccess, onError });
        }}
      />
    </div>
  );
}
