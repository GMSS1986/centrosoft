import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import {
  usePipelineStages,
  useCreatePipelineStage,
  useUpdatePipelineStage,
  useReorderPipelineStages,
  useDeletePipelineStage,
} from '@/hooks/use-pipeline-stages';
import { PageHeader } from '@/components/shared/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';
import { StageRow } from '@/components/crm/stage-row';

// Gestão do funil (F5a): cadastro dinâmico das etapas — criar, reordenar, marcar ganho/perda, excluir.
export function FunnelPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: stages = [], isLoading } = usePipelineStages();
  const createStage = useCreatePipelineStage();
  const updateStage = useUpdatePipelineStage();
  const reorderStages = useReorderPipelineStages();
  const deleteStage = useDeletePipelineStage();
  const [newName, setNewName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  if (isLoading) return <Spinner />;

  const onError = (err: unknown) =>
    toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? t('common.error'));

  const move = (index: number, dir: -1 | 1) => {
    const next = [...stages];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    reorderStages.mutate(next.map((s) => s._id));
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('crm.eyebrow')}
        title={t('crm.manageFunnel')}
        back={{ label: t('common.back'), onClick: () => navigate('/crm') }}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newName.trim()) return;
          createStage.mutate({ name: newName.trim() }, { onSuccess: () => setNewName(''), onError });
        }}
        className="mb-5 flex gap-2"
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={t('crm.stageNamePlaceholder')}
          className="flex-1 rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2.5 text-[0.875rem] text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)]"
        />
        <button
          type="submit"
          disabled={createStage.isPending}
          className="flex items-center gap-2 rounded-[8px] bg-[var(--accent)] px-5 py-2.5 text-[0.875rem] font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> {t('crm.addStage')}
        </button>
      </form>

      {stages.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('crm.noStagesYet')}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {stages.map((stage, i) => (
            <StageRow
              key={stage._id}
              stage={stage}
              isFirst={i === 0}
              isLast={i === stages.length - 1}
              onMove={(dir) => move(i, dir)}
              onRename={(name) => name.trim() && updateStage.mutate({ id: stage._id, input: { name: name.trim() } })}
              onToggle={(patch) => updateStage.mutate({ id: stage._id, input: patch })}
              onDelete={() => setDeleteTarget(stage._id)}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('crm.confirmDeleteStage')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteStage.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteStage.mutate(deleteTarget, { onSuccess: () => toast.success(t('crm.deletedStage')), onError });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
