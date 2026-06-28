import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { StatusBadge } from '@/components/shared/status-badge';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { MOCK_SECTORS, BUSINESS_UNITS, type Sector } from './mock';

// Tela-padrão de LISTAGEM: cabeçalho + filtros + tabela. Dados mockados para avaliação.
export function SectorsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [unit, setUnit] = useState(BUSINESS_UNITS[0].value);
  const [deleteTarget, setDeleteTarget] = useState<Sector | null>(null);

  const rows = useMemo(
    () =>
      MOCK_SECTORS.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.acronym.toLowerCase().includes(search.toLowerCase()),
      ),
    [search],
  );

  const columns: Column<Sector>[] = [
    { key: 'name', label: t('sectors.name'), render: (r) => <span className="font-medium text-[var(--text-primary)]">{r.name}</span> },
    { key: 'acronym', label: t('sectors.acronym'), render: (r) => r.acronym },
    { key: 'businessUnit', label: t('sectors.businessUnit'), render: (r) => r.businessUnit },
    { key: 'email', label: t('sectors.email'), render: (r) => r.email ?? '—' },
    { key: 'order', label: t('sectors.order'), align: 'center', render: (r) => (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] text-[0.75rem]">{r.order}</span>
    ) },
    { key: 'status', label: t('sectors.status'), align: 'center', sortValue: (r) => r.active, render: (r) => (
      <StatusBadge active={r.active} activeLabel={t('sectors.active')} inactiveLabel={t('sectors.inactive')} />
    ) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('sectors.eyebrow')}
        title={t('sectors.title')}
        action={{ label: t('sectors.new'), onClick: () => navigate('/sectors/new') }}
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('sectors.searchPlaceholder')}
        searchLabel={t('sectors.search')}
        select={{
          label: t('sectors.businessUnit'),
          value: unit,
          options: BUSINESS_UNITS,
          onChange: setUnit,
        }}
        onRefresh={() => setSearch('')}
      />

      <DataTable
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        initialSortKey="name"
        actionsLabel={t('sectors.actions')}
        onEdit={(r) => navigate(`/sectors/${r.id}/edit`)}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('sectors.confirmDelete')}
        variant="danger"
        confirmLabel={t('common.delete')}
        onConfirm={() => {
          toast.success(t('sectors.deleted'));
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
