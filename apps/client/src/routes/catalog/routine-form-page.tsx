import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useRoutine, useCreateRoutine, useUpdateRoutine } from '@/hooks/use-routines';
import { RoutineForm } from '@/components/catalog/routine-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { TipNote } from '@/components/shared/tip-note';
import { Spinner } from '@/components/shared/spinner';

export function RoutineFormPage() {
  const { id, subareaId: subareaParam } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: routine, isLoading } = useRoutine(id ?? '');
  const createRoutine = useCreateRoutine();
  const updateRoutine = useUpdateRoutine();

  if (isEdit && isLoading) return <Spinner />;

  const subareaId = isEdit ? routine?.subarea ?? '' : subareaParam ?? '';
  const back = `/catalog/subareas/${subareaId}`;
  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  return (
    <div>
      <FormPageHeader
        eyebrow={t('catalog.routines')}
        title={isEdit ? t('catalog.editRoutine') : t('catalog.newRoutine')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
      />
      <RoutineForm
        subareaId={subareaId}
        initial={isEdit ? routine : undefined}
        isPending={createRoutine.isPending || updateRoutine.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('catalog.savedRoutine'));
            navigate(back);
          };
          if (isEdit) updateRoutine.mutate({ id: id!, input }, { onSuccess, onError });
          else createRoutine.mutate(input, { onSuccess, onError });
        }}
      />
      <TipNote>
        <span>
          <strong>{t('catalog.tipLabel')}</strong> {t('catalog.tipRoutine')}
        </span>
      </TipNote>
    </div>
  );
}
