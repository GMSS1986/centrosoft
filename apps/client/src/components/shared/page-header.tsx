import { ArrowLeft, Plus } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  /** Botão "Voltar" à esquerda — usado em telas de drill-down (ex.: subáreas de um módulo). */
  back?: { label: string; onClick: () => void };
  action?: { label: string; onClick: () => void; icon?: ReactNode };
}

// Cartão de cabeçalho das telas de listagem: (voltar opcional) + sobretítulo dourado + título + ação à direita.
export function PageHeader({ eyebrow, title, back, action }: PageHeaderProps) {
  return (
    <div className="mb-5 flex items-center justify-between rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-6 py-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-5">
        {back && (
          <button
            onClick={back.onClick}
            className="flex items-center gap-1.5 text-[0.875rem] font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
          >
            <ArrowLeft className="h-4 w-4" /> {back.label}
          </button>
        )}
        <div>
          <p className="text-[0.75rem] font-semibold uppercase tracking-wide text-[var(--accent)]">
            {eyebrow}
          </p>
          <h1 className="text-[1.375rem] font-semibold text-[var(--text-primary)]">{title}</h1>
        </div>
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="flex items-center gap-2 rounded-[8px] bg-[var(--accent)] px-4 py-2.5 text-[0.875rem] font-semibold text-[var(--on-accent)] shadow-sm transition-colors hover:bg-[var(--accent-hover)]"
        >
          {action.icon ?? <Plus className="h-4 w-4" />}
          {action.label}
        </button>
      )}
    </div>
  );
}
