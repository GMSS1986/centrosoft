import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TaskDTO, TaskStatus, TaskPriority } from '@app/shared';
import type { TaskInput } from '@/services/task.service';

const inputCls =
  'w-full rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2 text-[0.875rem] text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20';

interface TaskFormProps {
  initial?: TaskDTO;
  isPending?: boolean;
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
}

export function TaskForm({ initial, isPending, onSubmit, onCancel }: TaskFormProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? 'todo');
  const [priority, setPriority] = useState<TaskPriority>(initial?.priority ?? 'medium');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ title, description, status, priority });
      }}
      className="space-y-4"
    >
      <div>
        <label className="mb-1 block text-[0.875rem] text-[var(--text-secondary)]">{t('tasks.fieldTitle')}</label>
        <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-[0.875rem] text-[var(--text-secondary)]">{t('tasks.description')}</label>
        <textarea className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-[0.875rem] text-[var(--text-secondary)]">{t('tasks.status')}</label>
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            <option value="todo">{t('tasks.statusTodo')}</option>
            <option value="doing">{t('tasks.statusDoing')}</option>
            <option value="done">{t('tasks.statusDone')}</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[0.875rem] text-[var(--text-secondary)]">{t('tasks.priority')}</label>
          <select className={inputCls} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            <option value="low">{t('tasks.priorityLow')}</option>
            <option value="medium">{t('tasks.priorityMedium')}</option>
            <option value="high">{t('tasks.priorityHigh')}</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-[6px] px-3 py-1.5 text-[0.875rem] text-[var(--text-muted)] hover:bg-[var(--surface-light)] hover:text-[var(--text-primary)]"
        >
          {t('common.cancel')}
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-[6px] bg-[var(--accent)] px-4 py-2 text-[0.875rem] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[var(--accent-hover)] hover:shadow-md disabled:opacity-50"
        >
          {t('common.save')}
        </button>
      </div>
    </form>
  );
}
