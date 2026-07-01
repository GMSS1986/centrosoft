import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { MultiplierDTO } from '@app/shared';
import { useMultipliers, useDeleteMultiplier } from '@/hooks/use-multipliers';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

export function MultipliersPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: items = [], isLoading } = useMultipliers();
  const deleteMultiplier = useDeleteMultiplier();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter((i) => i.name.toLowerCase().includes(q));
  }, [items, search]);

  const columns: Column<MultiplierDTO>[] = [
    { key: 'name', label: t('commercial.multiplierName'), render: (i) => <span className="font-medium text-[var(--text-primary)]">{i.name}</span> },
    { key: 'factor', label: t('commercial.factor'), align: 'center', render: (i) => `${i.factor}×` },
    { key: 'condition', label: t('commercial.condition'), render: (i) => i.condition || '—' },
    { key: 'active', label: t('commercial.activeLabel'), align: 'center', sortValue: (i) => (i.active ? 1 : 0), render: (i) => (i.active ? t('commercial.activeYes') : t('commercial.activeNo')) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('commercial.eyebrow')}
        title={t('commercial.multipliers')}
        back={{ label: t('common.back'), onClick: () => navigate('/commercial') }}
        action={{ label: t('commercial.newMultiplier'), onClick: () => navigate('/commercial/multipliers/new') }}
      />
      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder={t('commercial.searchMultipliers')} searchLabel={t('catalog.search')} onRefresh={() => setSearch('')} />

      {isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('commercial.emptyMultipliers')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(i) => i._id}
          initialSortKey="name"
          actionsLabel={t('catalog.actions')}
          onEdit={(i) => navigate(`/commercial/multipliers/${i._id}/edit`)}
          onDelete={(i) => setDeleteTarget(i._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('commercial.confirmDeleteMultiplier')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteMultiplier.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMultiplier.mutate(deleteTarget, { onSuccess: () => toast.success(t('commercial.deletedMultiplier')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
