import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePipelineStages } from '@/hooks/use-pipeline-stages';
import { useCreateOpportunity } from '@/hooks/use-opportunities';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { Field, SelectField } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';
import { Spinner } from '@/components/shared/spinner';

// Nova oportunidade: nome do cliente + etapa inicial do funil. Edição (nome/etapa) vive no detalhe.
export function OpportunityFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: stages = [], isLoading } = usePipelineStages();
  const createOpportunity = useCreateOpportunity();
  const [clientName, setClientName] = useState('');
  const [stageId, setStageId] = useState('');
  const back = '/crm';

  if (isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  return (
    <div>
      <FormPageHeader
        eyebrow={t('crm.pipeline')}
        title={t('crm.newOpportunity')}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const stage = stageId || stages[0]?._id;
          if (!stage) return;
          createOpportunity.mutate(
            { clientName, stageId: stage },
            {
              onSuccess: (opp) => {
                toast.success(t('crm.savedOpportunity'));
                navigate(`/crm/opportunities/${opp._id}`);
              },
              onError,
            },
          );
        }}
        className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
          <Field label={t('crm.clientName')} required value={clientName} onChange={(e) => setClientName(e.target.value)} />
          <SelectField
            label={t('crm.stage')}
            value={stageId || stages[0]?._id || ''}
            onChange={(e) => setStageId(e.target.value)}
            options={stages.map((s) => ({ value: s._id, label: s.name }))}
          />
        </div>
        <div className="mt-8">
          <FormFooter cancelLabel={t('common.cancel')} saveLabel={t('common.save')} onCancel={() => navigate(back)} isPending={createOpportunity.isPending} />
        </div>
      </form>
    </div>
  );
}
