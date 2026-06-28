interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
}

// Switch com rótulo acima — dourado quando ligado.
export function Toggle({ label, checked, onChange, description }: ToggleProps) {
  return (
    <div>
      <p className="mb-2 text-[0.75rem] text-[var(--text-muted)]">{label}</p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            checked ? 'bg-[var(--accent)]' : 'bg-[var(--input-border)]'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              checked ? 'translate-x-[1.375rem]' : 'translate-x-0.5'
            }`}
          />
        </button>
        {description && (
          <span className="text-[0.875rem] text-[var(--text-secondary)]">{description}</span>
        )}
      </div>
    </div>
  );
}
