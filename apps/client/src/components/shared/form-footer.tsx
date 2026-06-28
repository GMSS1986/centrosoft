import { Save } from 'lucide-react';

interface FormFooterProps {
  cancelLabel: string;
  saveLabel: string;
  onCancel: () => void;
  isPending?: boolean;
}

// Rodapé de formulário: Cancelar (contorno) + Salvar (dourado com ícone), alinhados à direita.
export function FormFooter({ cancelLabel, saveLabel, onCancel, isPending }: FormFooterProps) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-[8px] border border-[var(--accent)] px-5 py-2.5 text-[0.875rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)]"
      >
        {cancelLabel}
      </button>
      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 rounded-[8px] bg-[var(--accent)] px-5 py-2.5 text-[0.875rem] font-semibold text-[var(--on-accent)] shadow-sm transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
      >
        <Save className="h-4 w-4" /> {saveLabel}
      </button>
    </div>
  );
}
