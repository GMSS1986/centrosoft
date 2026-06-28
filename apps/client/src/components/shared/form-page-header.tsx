import { ArrowLeft } from 'lucide-react';

interface FormPageHeaderProps {
  eyebrow: string;
  title: string;
  backLabel: string;
  onBack: () => void;
}

// Cabeçalho das telas de formulário: "Voltar" + sobretítulo + título, em cartão branco.
export function FormPageHeader({ eyebrow, title, backLabel, onBack }: FormPageHeaderProps) {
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
    </div>
  );
}
