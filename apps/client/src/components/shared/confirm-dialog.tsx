// Diálogo de confirmação — NUNCA usar confirm()/alert() nativos.
interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  variant?: 'danger' | 'default';
  confirmLabel?: string;
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  variant = 'default',
  confirmLabel = 'OK',
  isPending,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;
  const danger = variant === 'danger';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div
        className="w-full max-w-sm rounded-[8px] border border-[var(--glass-border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-lg)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-[1rem] font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="mt-2 text-[0.875rem] text-[var(--text-secondary)]">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-[6px] px-3 py-1.5 text-[0.875rem] text-[var(--text-muted)] hover:bg-[var(--surface-light)] hover:text-[var(--text-primary)]"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className={`rounded-[6px] px-4 py-2 text-[0.875rem] font-medium text-white shadow-sm transition-all duration-200 disabled:opacity-50 ${
              danger ? 'bg-[var(--error)] hover:opacity-90' : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
