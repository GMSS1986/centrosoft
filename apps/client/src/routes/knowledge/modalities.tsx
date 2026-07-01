import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { ModalityDTO } from '@app/shared';
import { useModalities, useDeleteModality } from '@/hooks/use-modalities';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

export function ModalitiesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: modalities = [], isLoading } = useModalities();
  const deleteModality = useDeleteModality();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return modalities.filter((m) => m.name.toLowerCase().includes(q));
  }, [modalities, search]);

  const columns: Column<ModalityDTO>[] = [
    { key: 'name', label: t('knowledge.modalityName'), render: (m) => <span className="font-medium text-[var(--text-primary)]">{m.name}</span> },
    { key: 'targetProfile', label: t('knowledge.targetProfile'), render: (m) => m.targetProfile || '—' },
    { key: 'modules', label: t('knowledge.modules'), align: 'center', sortValue: (m) => m.modules.length, render: (m) => m.modules.length },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('knowledge.eyebrow')}
        title={t('knowledge.modalities')}
        back={{ label: t('common.back'), onClick: () => navigate('/knowledge') }}
        action={{ label: t('knowledge.newModality'), onClick: () => navigate('/knowledge/modalities/new') }}
      />
      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder={t('knowledge.searchModalities')} searchLabel={t('catalog.search')} onRefresh={() => setSearch('')} />

      {isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('knowledge.emptyModalities')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(m) => m._id}
          initialSortKey="name"
          actionsLabel={t('catalog.actions')}
          onEdit={(m) => navigate(`/knowledge/modalities/${m._id}/edit`)}
          onDelete={(m) => setDeleteTarget(m._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('knowledge.confirmDeleteModality')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteModality.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteModality.mutate(deleteTarget, { onSuccess: () => toast.success(t('knowledge.deletedModality')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
