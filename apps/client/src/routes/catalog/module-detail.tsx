import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { RoutineDTO } from '@app/shared';
import { useModule } from '@/hooks/use-modules';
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

// Drill-down nível 2 (folha): rotinas de um módulo. Catálogo dinâmico de 2 níveis.
export function ModuleDetailPage() {
  const { moduleId = '' } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: mod } = useModule(moduleId);
  const { data: routines = [], isLoading } = useRoutines(moduleId);
  const deleteRoutine = useDeleteRoutine();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return routines.filter((r) => r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q));
  }, [routines, search]);

  const columns: Column<RoutineDTO>[] = [
    { key: 'code', label: t('catalog.code'), render: (r) => <span className="font-mono text-[0.8125rem] text-[var(--text-muted)]">{r.code}</span> },
    { key: 'name', label: t('catalog.name'), render: (r) => (
      <span className="flex items-center gap-2">
        <span className="font-medium text-[var(--text-primary)]">{r.name}</span>
        {r.clientResponsible && (
          <span className="rounded-full bg-[var(--accent-light)] px-2 py-0.5 text-[0.6875rem] font-semibold text-[var(--accent)]">
            {t('catalog.clientBadge')}
          </span>
        )}
      </span>
    ) },
    { key: 'scopeType', label: t('catalog.scopeType'), align: 'center', render: (r) => (
      <span className={`rounded-full px-2 py-0.5 text-[0.75rem] font-medium ${r.scopeType === 'extra' ? 'bg-[var(--accent-light)] text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
        {t(`catalog.scope${r.scopeType === 'extra' ? 'Extra' : 'Standard'}`)}
      </span>
    ) },
    { key: 'hours', label: t('catalog.hours'), align: 'center', render: (r) => `${r.hours}h` },
    { key: 'stage', label: t('catalog.stage'), render: (r) => t(`catalog.stage_${r.stage}`) },
    { key: 'complexity', label: t('catalog.complexity'), align: 'center', render: (r) => (
      <span className={`text-[0.8125rem] font-medium ${complexityStyles[r.complexity]}`}>
        {t(`catalog.complexity${r.complexity.charAt(0).toUpperCase() + r.complexity.slice(1)}`)}
      </span>
    ) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={mod?.name ?? t('catalog.modules')}
        title={t('catalog.routines')}
        back={{ label: t('common.back'), onClick: () => navigate('/catalog') }}
        action={{ label: t('catalog.newRoutine'), onClick: () => navigate(`/catalog/modules/${moduleId}/routines/new`) }}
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
