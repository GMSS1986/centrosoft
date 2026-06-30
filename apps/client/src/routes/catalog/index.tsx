import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { ModuleDTO } from '@app/shared';
import { useModules, useDeleteModule } from '@/hooks/use-modules';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

// Tela-padrão de LISTAGEM (nível raiz do catálogo): cabeçalho + filtros + tabela.
export function ModulesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: modules = [], isLoading } = useModules();
  const deleteModule = useDeleteModule();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return modules.filter((m) => m.name.toLowerCase().includes(q) || m.code.toLowerCase().includes(q));
  }, [modules, search]);

  const columns: Column<ModuleDTO>[] = [
    { key: 'code', label: t('catalog.code'), render: (r) => <span className="font-mono text-[0.8125rem] text-[var(--text-muted)]">{r.code}</span> },
    { key: 'name', label: t('catalog.name'), render: (r) => (
      <button onClick={() => navigate(`/catalog/modules/${r._id}`)} className="font-medium text-[var(--accent)] hover:underline">
        {r.name}
      </button>
    ) },
    { key: 'functionalArea', label: t('catalog.functionalArea'), render: (r) => r.functionalArea || '—' },
    { key: 'prereqs', label: t('catalog.prereqs'), sortable: false, render: (r) => (r.prereqs.length ? r.prereqs.join(', ') : '—') },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('catalog.eyebrow')}
        title={t('catalog.modules')}
        action={{ label: t('catalog.newModule'), onClick: () => navigate('/catalog/modules/new') }}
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
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('catalog.emptyModules')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(r) => r._id}
          initialSortKey="code"
          actionsLabel={t('catalog.actions')}
          onView={(r) => navigate(`/catalog/modules/${r._id}`)}
          viewTitle={t('catalog.viewRoutines')}
          onEdit={(r) => navigate(`/catalog/modules/${r._id}/edit`)}
          onDelete={(r) => setDeleteTarget(r._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('catalog.confirmDeleteModule')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteModule.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteModule.mutate(deleteTarget, { onSuccess: () => toast.success(t('catalog.deletedModule')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
