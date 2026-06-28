import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSubarea, useCreateSubarea, useUpdateSubarea } from '@/hooks/use-subareas';
import { SubareaForm } from '@/components/catalog/subarea-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { TipNote } from '@/components/shared/tip-note';
import { Spinner } from '@/components/shared/spinner';

export function SubareaFormPage() {
  const { id, moduleId: moduleParam } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: sub, isLoading } = useSubarea(id ?? '');
  const createSubarea = useCreateSubarea();
  const updateSubarea = useUpdateSubarea();

  if (isEdit && isLoading) return <Spinner />;

  const moduleId = isEdit ? sub?.module ?? '' : moduleParam ?? '';
  const back = `/catalog/modules/${moduleId}`;
  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  return (
    <div>
      <FormPageHeader
        eyebrow={t('catalog.subareas')}
        title={isEdit ? t('catalog.editSubarea') : t('catalog.newSubarea')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
      />
      <SubareaForm
        moduleId={moduleId}
        initial={isEdit ? sub : undefined}
        isPending={createSubarea.isPending || updateSubarea.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('catalog.savedSubarea'));
            navigate(back);
          };
          if (isEdit) updateSubarea.mutate({ id: id!, input }, { onSuccess, onError });
          else createSubarea.mutate(input, { onSuccess, onError });
        }}
      />
      <TipNote>
        <span>
          <strong>{t('catalog.tipLabel')}</strong> {t('catalog.tipSubarea')}
        </span>
      </TipNote>
    </div>
  );
}
