import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { RoutineDTO } from '@app/shared';
import { useSubarea } from '@/hooks/use-subareas';
import { useRoutines, useDeleteRoutine } from '@/hooks/use-routines';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

const complexityStyles: Record<string, string> = {
  low: 'text-[var(--text-muted)]',
  medium: 'text-[var(--warning)]',
  high: 'text-[var(--error)]',
};

// Drill-down nível 3 (folha): rotinas de uma subárea. Listagem padrão, sem novo drill-down.
export function SubareaDetailPage() {
  const { subareaId = '' } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: subarea } = useSubarea(subareaId);
  const { data: routines = [], isLoading } = useRoutines(subareaId);
  const deleteRoutine = useDeleteRoutine();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const backTo = subarea ? `/catalog/modules/${subarea.module}` : '/catalog';

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return routines.filter((r) => r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q));
  }, [routines, search]);

  const columns: Column<RoutineDTO>[] = [
    { key: 'code', label: t('catalog.code'), render: (r) => <span className="font-mono text-[0.8125rem] text-[var(--text-muted)]">{r.code}</span> },
    { key: 'name', label: t('catalog.name'), render: (r) => <span className="font-medium text-[var(--text-primary)]">{r.name}</span> },
    { key: 'hours', label: t('catalog.hours'), align: 'center', sortValue: (r) => r.paramHours + r.trainHours, render: (r) => `${r.paramHours + r.trainHours}h` },
    { key: 'complexity', label: t('catalog.complexity'), align: 'center', render: (r) => (
      <span className={`text-[0.8125rem] font-medium ${complexityStyles[r.complexity]}`}>
        {t(`catalog.complexity${r.complexity.charAt(0).toUpperCase() + r.complexity.slice(1)}`)}
      </span>
    ) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={subarea?.name ?? t('catalog.subareas')}
        title={t('catalog.routines')}
        back={{ label: t('common.back'), onClick: () => navigate(backTo) }}
        action={{ label: t('catalog.newRoutine'), onClick: () => navigate(`/catalog/subareas/${subareaId}/routines/new`) }}
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('catalog.searchPlaceholder')}
        searchLabel={t('catalog.search')}
        onRefresh={() => setSearch('')}
      />

      {isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('catalog.emptyRoutines')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(r) => r._id}
          initialSortKey="code"
          actionsLabel={t('catalog.actions')}
          onEdit={(r) => navigate(`/catalog/routines/${r._id}/edit`)}
          onDelete={(r) => setDeleteTarget(r._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('catalog.confirmDeleteRoutine')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteRoutine.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteRoutine.mutate(deleteTarget, { onSuccess: () => toast.success(t('catalog.deletedRoutine')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
