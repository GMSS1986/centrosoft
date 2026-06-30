import { ArrowLeft, type LucideIcon } from 'lucide-react';

interface FormPageHeaderProps {
  eyebrow: string;
  title: string;
  backLabel: string;
  onBack: () => void;
  /** Ação opcional à direita do cabeçalho (ex.: "Ver rotinas" na edição de módulo). */
  action?: { label: string; onClick: () => void; icon?: LucideIcon };
}

// Cabeçalho das telas de formulário: "Voltar" + sobretítulo + título, em cartão branco.
export function FormPageHeader({ eyebrow, title, backLabel, onBack, action }: FormPageHeaderProps) {
  const ActionIcon = action?.icon;
  return (
    <div className="mb-5 flex items-center gap-5 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-6 py-5 shadow-[var(--shadow-card)]">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-[0.875rem] font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
      >
        <ArrowLeft className="h-4 w-4" /> {backLabel}
      </button>
      <div>
        <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-[var(--accent)]">
          {eyebrow}
        </p>
        <h1 className="text-[1.375rem] font-semibold text-[var(--text-primary)]">{title}</h1>
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="ml-auto flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] px-3.5 py-2 text-[0.875rem] font-semibold text-[var(--accent)] hover:bg-[var(--surface-light)]"
        >
          {ActionIcon && <ActionIcon className="h-4 w-4" />} {action.label}
        </button>
      )}
    </div>
  );
}
