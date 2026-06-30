import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ListTree } from 'lucide-react';
import { useModule, useCreateModule, useUpdateModule } from '@/hooks/use-modules';
import { ModuleForm } from '@/components/catalog/module-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { TipNote } from '@/components/shared/tip-note';
import { Spinner } from '@/components/shared/spinner';

export function ModuleFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: mod, isLoading } = useModule(id ?? '');
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const back = '/catalog';

  if (isEdit && isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  return (
    <div>
      <FormPageHeader
        eyebrow={t('catalog.modules')}
        title={isEdit ? t('catalog.editModule') : t('catalog.newModule')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
        action={
          isEdit
            ? { label: t('catalog.viewRoutines'), icon: ListTree, onClick: () => navigate(`/catalog/modules/${id}`) }
            : undefined
        }
      />
      <ModuleForm
        initial={isEdit ? mod : undefined}
        isPending={createModule.isPending || updateModule.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('catalog.savedModule'));
            navigate(back);
          };
          if (isEdit) updateModule.mutate({ id: id!, input }, { onSuccess, onError });
          else createModule.mutate(input, { onSuccess, onError });
        }}
      />
      <TipNote>
        <span>
          <strong>{t('catalog.tipLabel')}</strong> {t('catalog.tipModule')}
        </span>
      </TipNote>
    </div>
  );
}
