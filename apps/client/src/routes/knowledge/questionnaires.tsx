import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { QuestionnaireDTO } from '@app/shared';
import { useQuestionnaires, useDeleteQuestionnaire } from '@/hooks/use-questionnaires';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

export function QuestionnairesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: items = [], isLoading } = useQuestionnaires();
  const deleteQuestionnaire = useDeleteQuestionnaire();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter((i) => i.name.toLowerCase().includes(q));
  }, [items, search]);

  const columns: Column<QuestionnaireDTO>[] = [
    { key: 'name', label: t('knowledge.questionnaireName'), render: (i) => <span className="font-medium text-[var(--text-primary)]">{i.name}</span> },
    { key: 'version', label: t('knowledge.version'), align: 'center', render: (i) => (i.status === 'published' ? `v${i.version}` : '—') },
    { key: 'status', label: t('knowledge.status'), align: 'center', render: (i) => (
      <span className={`rounded-full px-2 py-0.5 text-[0.75rem] font-medium ${i.status === 'published' ? 'bg-[var(--success-light,var(--accent-light))] text-[var(--success,var(--accent))]' : 'text-[var(--text-muted)]'}`}>
        {t(`knowledge.status${i.status === 'published' ? 'Published' : 'Draft'}`)}
      </span>
    ) },
    { key: 'questions', label: t('knowledge.questions'), align: 'center', sortValue: (i) => (i.status === 'published' ? i.questionsSnapshot.length : i.questions.length), render: (i) => (i.status === 'published' ? i.questionsSnapshot.length : i.questions.length) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('knowledge.eyebrow')}
        title={t('knowledge.questionnaires')}
        back={{ label: t('common.back'), onClick: () => navigate('/knowledge') }}
        action={{ label: t('knowledge.newQuestionnaire'), onClick: () => navigate('/knowledge/questionnaires/new') }}
      />
      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder={t('knowledge.searchQuestionnaires')} searchLabel={t('catalog.search')} onRefresh={() => setSearch('')} />

      {isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('knowledge.emptyQuestionnaires')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(i) => i._id}
          initialSortKey="name"
          actionsLabel={t('catalog.actions')}
          onView={(i) => navigate(`/knowledge/questionnaires/${i._id}/edit`)}
          viewTitle={t('knowledge.openQuestionnaire')}
          onDelete={(i) => setDeleteTarget(i._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('knowledge.confirmDeleteQuestionnaire')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteQuestionnaire.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteQuestionnaire.mutate(deleteTarget, { onSuccess: () => toast.success(t('knowledge.deletedQuestionnaire')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
