import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useTasks, useCreateTask, useDeleteTask } from '@/hooks/use-tasks';
import { TaskCard } from '@/components/tasks/task-card';
import { TaskForm } from '@/components/tasks/task-form';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';

export function TasksPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: tasks = [], isLoading } = useTasks();
  const createTask = useCreateTask();
  const deleteTask = useDeleteTask();
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[1.625rem] font-semibold text-[var(--text-primary)]">{t('tasks.title')}</h1>
          <div className="mt-1 h-[3px] w-10 rounded-full bg-[var(--accent)]" />
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 rounded-[6px] bg-[var(--accent)] px-4 py-2 text-[0.875rem] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[var(--accent-hover)] hover:shadow-md hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" /> {t('tasks.new')}
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
        </div>
      ) : tasks.length === 0 ? (
        <p className="text-[0.875rem] text-[var(--text-muted)]">{t('tasks.empty')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} onClick={(id) => navigate(`/tasks/${id}`)} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setCreating(false)}>
          <div
            className="w-full max-w-md rounded-[8px] border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 text-[1.125rem] font-semibold text-[var(--text-primary)]">{t('tasks.new')}</h2>
            <TaskForm
              isPending={createTask.isPending}
              onCancel={() => setCreating(false)}
              onSubmit={(input) =>
                createTask.mutate(input, {
                  onSuccess: () => {
                    setCreating(false);
                    toast.success('Tarefa criada');
                  },
                })
              }
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('tasks.confirmDelete')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteTask.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteTask.mutate(deleteTarget, { onSuccess: () => toast.success('Tarefa excluída') });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
