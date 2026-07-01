import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { QuestionDTO } from '@app/shared';
import { useQuestions, useDeleteQuestion } from '@/hooks/use-questions';
import { PageHeader } from '@/components/shared/page-header';
import { FilterBar } from '@/components/shared/filter-bar';
import { DataTable, type Column } from '@/components/shared/data-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Spinner } from '@/components/shared/spinner';

export function QuestionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: questions = [], isLoading } = useQuestions();
  const deleteQuestion = useDeleteQuestion();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return questions.filter((qq) => qq.text.toLowerCase().includes(q));
  }, [questions, search]);

  const columns: Column<QuestionDTO>[] = [
    { key: 'text', label: t('knowledge.questionText'), render: (q) => <span className="font-medium text-[var(--text-primary)]">{q.text}</span> },
    { key: 'type', label: t('knowledge.questionType'), align: 'center', render: (q) => (
      <span className={`rounded-full px-2 py-0.5 text-[0.75rem] font-medium ${q.type === 'consultative' ? 'bg-[var(--accent-light)] text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
        {t(`knowledge.type${q.type === 'closed' ? 'Closed' : 'Consultative'}`)}
      </span>
    ) },
    { key: 'weight', label: t('knowledge.weight'), align: 'center', render: (q) => q.weight },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t('knowledge.eyebrow')}
        title={t('knowledge.questionsTitle')}
        back={{ label: t('common.back'), onClick: () => navigate('/knowledge') }}
        action={{ label: t('knowledge.newQuestion'), onClick: () => navigate('/knowledge/questions/new') }}
      />
      <FilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder={t('knowledge.searchQuestions')} searchLabel={t('catalog.search')} onRefresh={() => setSearch('')} />

      {isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('knowledge.emptyQuestions')}</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={(q) => q._id}
          initialSortKey="text"
          actionsLabel={t('catalog.actions')}
          onEdit={(q) => navigate(`/knowledge/questions/${q._id}/edit`)}
          onDelete={(q) => setDeleteTarget(q._id)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('knowledge.confirmDeleteQuestion')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteQuestion.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteQuestion.mutate(deleteTarget, { onSuccess: () => toast.success(t('knowledge.deletedQuestion')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
