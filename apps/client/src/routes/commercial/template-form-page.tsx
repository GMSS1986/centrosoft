import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Lock } from 'lucide-react';
import {
  useProposalTemplate,
  useCreateProposalTemplate,
  useUpdateProposalTemplate,
  useFinalizeProposalTemplate,
} from '@/hooks/use-proposal-templates';
import { TemplateForm } from '@/components/commercial/template-form';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

export function TemplateFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: tpl, isLoading } = useProposalTemplate(id ?? '');
  const createTemplate = useCreateProposalTemplate();
  const updateTemplate = useUpdateProposalTemplate();
  const finalizeTemplate = useFinalizeProposalTemplate();
  const [confirmFinalize, setConfirmFinalize] = useState(false);
  const back = '/commercial/templates';

  if (isEdit && isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));
  const isFinal = tpl?.final;

  // Versão final = imutável → visão somente leitura.
  if (isEdit && isFinal && tpl) {
    return (
      <div>
        <FormPageHeader
          eyebrow={`${t(`commercial.kind_${tpl.kind}`)} · v${tpl.version}`}
          title={tpl.title}
          backLabel={t('common.back')}
          onBack={() => navigate(back)}
        />
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
          <p className="mb-4 text-[0.8125rem] text-[var(--text-muted)]">{t('commercial.finalReadonly')}</p>
          <pre className="whitespace-pre-wrap font-sans text-[0.875rem] text-[var(--text-primary)]">{tpl.body || '—'}</pre>
        </div>
      </div>
    );
  }

  return (
    <div>
      <FormPageHeader
        eyebrow={t('commercial.templates')}
        title={isEdit ? t('commercial.editTemplate') : t('commercial.newTemplate')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
        action={isEdit ? { label: t('commercial.finalize'), icon: Lock, onClick: () => setConfirmFinalize(true) } : undefined}
      />
      <TemplateForm
        initial={isEdit ? tpl : undefined}
        isPending={createTemplate.isPending || updateTemplate.isPending}
        onCancel={() => navigate(back)}
        onSubmit={(input) => {
          const onSuccess = () => {
            toast.success(t('commercial.savedTemplate'));
            navigate(back);
          };
          if (isEdit) updateTemplate.mutate({ id: id!, input }, { onSuccess, onError });
          else createTemplate.mutate(input, { onSuccess, onError });
        }}
      />

      <ConfirmDialog
        open={confirmFinalize}
        title={t('commercial.finalizeTitle')}
        message={t('commercial.finalizeConfirm')}
        confirmLabel={t('commercial.finalize')}
        isPending={finalizeTemplate.isPending}
        onConfirm={() => {
          if (id) {
            finalizeTemplate.mutate(id, {
              onSuccess: () => {
                toast.success(t('commercial.finalizedToast'));
                navigate(back);
              },
              onError,
            });
          }
          setConfirmFinalize(false);
        }}
        onCancel={() => setConfirmFinalize(false)}
      />
    </div>
  );
}
