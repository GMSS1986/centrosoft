import { useTranslation } from 'react-i18next';
import { useTasks } from '@/hooks/use-tasks';

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[8px] border border-[var(--glass-border)] bg-[var(--glass-bg)] p-5 shadow-[var(--shadow-card)] backdrop-blur-xl">
      <div className="text-[0.875rem] text-[var(--text-muted)]">{label}</div>
      <div className="mt-1 text-[1.5rem] font-semibold text-[var(--text-primary)]">{value}</div>
    </div>
  );
}

export function DashboardPage() {
  const { t } = useTranslation();
  const { data: tasks = [] } = useTasks();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-[1.625rem] font-semibold text-[var(--text-primary)]">{t('nav.dashboard')}</h1>
        <div className="mt-1 h-[3px] w-10 rounded-full bg-[var(--accent)]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label={t('tasks.statusTodo')} value={tasks.filter((x) => x.status === 'todo').length} />
        <MetricCard label={t('tasks.statusDoing')} value={tasks.filter((x) => x.status === 'doing').length} />
        <MetricCard label={t('tasks.statusDone')} value={tasks.filter((x) => x.status === 'done').length} />
      </div>
    </div>
  );
}
