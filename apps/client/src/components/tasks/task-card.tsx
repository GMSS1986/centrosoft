import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TaskDTO } from '@app/shared';

const statusStyles: Record<string, string> = {
  todo: 'bg-[var(--surface-light)] text-[var(--text-muted)]',
  doing: 'bg-[var(--info)]/15 text-[var(--info)]',
  done: 'bg-[var(--success)]/15 text-[var(--success)]',
};

const priorityStyles: Record<string, string> = {
  low: 'text-[var(--text-muted)]',
  medium: 'text-[var(--warning)]',
  high: 'text-[var(--error)]',
};

interface TaskCardProps {
  task: TaskDTO;
  onDelete: (id: string) => void;
  onClick: (id: string) => void;
}

export function TaskCard({ task, onDelete, onClick }: TaskCardProps) {
  const { t } = useTranslation();
  return (
    <div
      onClick={() => onClick(task._id)}
      className="group cursor-pointer rounded-[8px] border border-[var(--glass-border)] bg-[var(--glass-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-xl transition-all duration-200 hover:border-[var(--accent)] hover:shadow-[var(--shadow-md)]"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="text-[1rem] font-semibold text-[var(--text-primary)]">{task.title}</h3>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task._id);
          }}
          className="rounded-[4px] p-1.5 text-[var(--text-muted)] opacity-0 transition-opacity hover:bg-[var(--surface-light)] hover:text-[var(--error)] group-hover:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {task.description && (
        <p className="mb-3 line-clamp-2 text-[0.875rem] text-[var(--text-secondary)]">{task.description}</p>
      )}
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-[0.75rem] font-medium ${statusStyles[task.status]}`}>
          {t(`tasks.status${task.status.charAt(0).toUpperCase() + task.status.slice(1)}`)}
        </span>
        <span className={`text-[0.75rem] font-medium ${priorityStyles[task.priority]}`}>
          {t(`tasks.priority${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}`)}
        </span>
      </div>
    </div>
  );
}
