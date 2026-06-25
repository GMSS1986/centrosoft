import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useTask, useUpdateTask } from '@/hooks/use-tasks';
import { TaskForm } from '@/components/tasks/task-form';

export function TaskDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: task, isLoading } = useTask(id);
  const updateTask = useUpdateTask();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </div>
    );
  }
  if (!task) return <p className="text-[0.875rem] text-[var(--text-muted)]">Tarefa não encontrada.</p>;

  return (
    <div className="max-w-md">
      <button
        onClick={() => navigate('/tasks')}
        className="mb-4 flex items-center gap-2 text-[0.875rem] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" /> {task.title}
      </button>
      <div className="rounded-[8px] border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
        <TaskForm
          initial={task}
          isPending={updateTask.isPending}
          onCancel={() => navigate('/tasks')}
          onSubmit={(input) =>
            updateTask.mutate(
              { id, input },
              {
                onSuccess: () => {
                  toast.success('Tarefa salva');
                  navigate('/tasks');
                },
              },
            )
          }
        />
      </div>
    </div>
  );
}
