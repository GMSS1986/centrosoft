import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { SlidersHorizontal } from 'lucide-react';
import { usePipelineStages } from '@/hooks/use-pipeline-stages';
import { useOpportunities, useUpdateOpportunity } from '@/hooks/use-opportunities';
import { PageHeader } from '@/components/shared/page-header';
import { Spinner } from '@/components/shared/spinner';
import { KanbanColumn } from '@/components/crm/kanban-column';

// Board do pipeline (F5a): colunas = etapas do funil, cards = oportunidades.
// Mover um card entre colunas (drag nativo) muda a etapa da oportunidade.
export function CrmBoardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: stages = [], isLoading: loadingStages } = usePipelineStages();
  const { data: opportunities = [], isLoading: loadingOpps } = useOpportunities();
  const updateOpportunity = useUpdateOpportunity();
  const draggingId = useRef<string | null>(null);

  if (loadingStages || loadingOpps) return <Spinner />;

  const handleDrop = (stageId: string) => {
    const id = draggingId.current;
    draggingId.current = null;
    if (!id) return;
    const opp = opportunities.find((o) => o._id === id);
    if (!opp || opp.stage === stageId) return;
    updateOpportunity.mutate({ id, input: { stageId } }, { onError: () => toast.error(t('common.error')) });
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('crm.eyebrow')}
        title={t('crm.pipeline')}
        action={stages.length > 0 ? { label: t('crm.newOpportunity'), onClick: () => navigate('/crm/opportunities/new') } : undefined}
      />

      {stages.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow-card)]">
          <p className="text-[0.875rem] text-[var(--text-muted)]">{t('crm.noStages')}</p>
          <button
            onClick={() => navigate('/crm/funnel')}
            className="mt-4 inline-flex items-center gap-2 rounded-[8px] bg-[var(--accent)] px-5 py-2.5 text-[0.875rem] font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <SlidersHorizontal className="h-4 w-4" /> {t('crm.manageFunnel')}
          </button>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <button
              onClick={() => navigate('/crm/funnel')}
              className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--accent)] px-4 py-2 text-[0.8125rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)]"
            >
              <SlidersHorizontal className="h-4 w-4" /> {t('crm.manageFunnel')}
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {stages.map((stage) => (
              <KanbanColumn
                key={stage._id}
                stage={stage}
                opportunities={opportunities.filter((o) => o.stage === stage._id)}
                onOpen={(id) => navigate(`/crm/opportunities/${id}`)}
                onDragStart={(id) => (draggingId.current = id)}
                onDrop={handleDrop}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
