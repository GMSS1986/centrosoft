import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Trash2, FileText, MessagesSquare } from 'lucide-react';
import { usePipelineStages } from '@/hooks/use-pipeline-stages';
import { useOpportunity, useUpdateOpportunity, useDeleteOpportunity } from '@/hooks/use-opportunities';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { SelectField } from '@/components/shared/field';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';
import { ClientUnitsSection } from '@/components/crm/client-units-section';

// Detalhe da oportunidade (F5a): troca de etapa + gestão de CNPJs. A montagem de escopo entra na F5b.
export function OpportunityDetailPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: opp, isLoading } = useOpportunity(id);
  const { data: stages = [] } = usePipelineStages();
  const updateOpportunity = useUpdateOpportunity();
  const deleteOpportunity = useDeleteOpportunity();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const back = '/crm';

  if (isLoading) return <Spinner />;
  if (!opp) {
    return <p className="text-[0.875rem] text-[var(--text-muted)]">{t('crm.opportunityNotFound')}</p>;
  }

  return (
    <div>
      <FormPageHeader
        eyebrow={t('crm.pipeline')}
        title={opp.clientName}
        backLabel={t('common.back')}
        onBack={() => navigate(back)}
        action={{ label: t('common.delete'), icon: Trash2, onClick: () => setConfirmDelete(true) }}
      />

      <div className="mb-5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <SelectField
            label={t('crm.stage')}
            value={opp.stage}
            onChange={(e) =>
              updateOpportunity.mutate(
                { id, input: { stageId: e.target.value } },
                { onSuccess: () => toast.success(t('crm.movedStage')), onError: () => toast.error(t('common.error')) },
              )
            }
            options={stages.map((s) => ({ value: s._id, label: s.name }))}
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
          <button
            onClick={() => navigate(`/crm/opportunities/${id}/interview`)}
            className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--accent)] px-4 py-2 text-[0.8125rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)]"
          >
            <MessagesSquare className="h-4 w-4" /> {t('interview.open')}
          </button>
          <button
            onClick={() => navigate(`/crm/opportunities/${id}/scope`)}
            className="inline-flex items-center gap-2 rounded-[8px] bg-[var(--accent)] px-4 py-2 text-[0.8125rem] font-semibold text-white transition-colors hover:opacity-90"
          >
            <FileText className="h-4 w-4" /> {t('scope.openBuilder')}
          </button>
        </div>
      </div>

      <ClientUnitsSection opportunityId={id} />

      <ConfirmDialog
        open={confirmDelete}
        title={t('common.confirmTitle')}
        message={t('crm.confirmDeleteOpportunity')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteOpportunity.isPending}
        onConfirm={() => {
          deleteOpportunity.mutate(id, {
            onSuccess: () => {
              toast.success(t('crm.deletedOpportunity'));
              navigate(back);
            },
          });
          setConfirmDelete(false);
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
