import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { SubareaDTO } from '@app/shared';
import { useModule } from '@/hooks/use-modules';
import { useSubareas, useDeleteSubarea } from '@/hooks/use-subareas';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

// Drill-down nível 2: subáreas de um módulo. Mesmo padrão de listagem, com "Voltar".
export function ModuleDetailPage() {
  const { moduleId = '' } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: mod } = useModule(moduleId);
  const { data: subareas = [], isLoading } = useSubareas(moduleId);
  const deleteSubarea = useDeleteSubarea();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return subareas.filter((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q));
  }, [subareas, search]);

  const columns: Column<SubareaDTO>[] = [
    { key: 'code', label: t('catalog.code'), render: (r) => <span className="font-mono text-[0.8125rem] text-[var(--text-muted)]">{r.code}</span> },
    { key: 'name', label: t('catalog.name'), render: (r) => (
      <button onClick={() => navigate(`/catalog/subareas/${r._id}`)} className="font-medium text-[var(--accent)] hover:underline">
        {r.name}
      </button>
    ) },
    { key: 'order', label: t('catalog.order'), align: 'center', render: (r) => r.order },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={mod?.name ?? t('catalog.modules')}
        title={t('catalog.subareas')}
        back={{ label: t('common.back'), onClick: () => navigate('/catalog') }}
        action={{ label: t('catalog.newSubarea'), onClick: () => navigate(`/catalog/modules/${moduleId}/subareas/new`) }}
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
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('catalog.emptySubareas')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(r) => r._id}
          initialSortKey="order"
          actionsLabel={t('catalog.actions')}
          onEdit={(r) => navigate(`/catalog/subareas/${r._id}/edit`)}
          onDelete={(r) => setDeleteTarget(r._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('catalog.confirmDeleteSubarea')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteSubarea.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteSubarea.mutate(deleteTarget, { onSuccess: () => toast.success(t('catalog.deletedSubarea')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
