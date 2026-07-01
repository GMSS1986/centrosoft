import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { ProposalTemplateDTO } from '@app/shared';
import { useProposalTemplates, useDeleteProposalTemplate } from '@/hooks/use-proposal-templates';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

export function TemplatesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: items = [], isLoading } = useProposalTemplates();
  const deleteTemplate = useDeleteProposalTemplate();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter((i) => i.title.toLowerCase().includes(q));
  }, [items, search]);

  const columns: Column<ProposalTemplateDTO>[] = [
    { key: 'title', label: t('commercial.templateTitle'), render: (i) => <span className="font-medium text-[var(--text-primary)]">{i.title}</span> },
    { key: 'kind', label: t('commercial.kind'), render: (i) => t(`commercial.kind_${i.kind}`) },
    { key: 'version', label: t('commercial.version'), align: 'center', render: (i) => `v${i.version}` },
    { key: 'status', label: t('commercial.status'), align: 'center', sortValue: (i) => (i.final ? 2 : i.active ? 1 : 0), render: (i) => (
      <span className={`rounded-full px-2 py-0.5 text-[0.75rem] font-medium ${i.final ? 'bg-[var(--success-light,var(--accent-light))] text-[var(--success,var(--accent))]' : 'text-[var(--text-muted)]'}`}>
        {i.final ? t('commercial.statusFinal') : t('commercial.statusDraft')}{i.active ? ` · ${t('commercial.statusActive')}` : ''}
      </span>
    ) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('commercial.eyebrow')}
        title={t('commercial.templates')}
        back={{ label: t('common.back'), onClick: () => navigate('/commercial') }}
        action={{ label: t('commercial.newTemplate'), onClick: () => navigate('/commercial/templates/new') }}
      />
      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder={t('commercial.searchTemplates')} searchLabel={t('catalog.search')} onRefresh={() => setSearch('')} />

      {isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('commercial.emptyTemplates')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(i) => i._id}
          initialSortKey="title"
          actionsLabel={t('catalog.actions')}
          onView={(i) => navigate(`/commercial/templates/${i._id}/edit`)}
          viewTitle={t('commercial.openTemplate')}
          onDelete={(i) => setDeleteTarget(i._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('commercial.confirmDeleteTemplate')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteTemplate.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteTemplate.mutate(deleteTarget, { onSuccess: () => toast.success(t('commercial.deletedTemplate')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
