import { ChevronDown } from 'lucide-react';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  hint?: string;
  /** Ícone/ação à direita dentro do campo (ex.: busca, limpar). */
  adornment?: ReactNode;
}

// Rótulo estático pousado na borda — usado por select/textarea, que sempre têm valor
// (não dá pra usar o truque de placeholder do input). Espelha o estado "flutuado" do Field.
const restingLabel =
  'pointer-events-none absolute left-3 top-0 -translate-y-1/2 bg-[var(--input-bg)] px-1 text-[0.6875rem] text-[var(--text-muted)]';
const controlBase =
  'w-full rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] px-3 pb-2 pt-2.5 text-[0.875rem] text-[var(--text-primary)] outline-none transition-all focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)]';

// Campo com rótulo flutuante (padrão "outlined"): o rótulo sobe para a borda
// ao focar ou quando há valor. Texto de ajuda abaixo. Use placeholder=" ".
export function Field({ label, required, hint, adornment, className, ...props }: FieldProps) {
  return (
    <div>
      <div className="relative">
        <input
          {...props}
          placeholder=" "
          className={`peer w-full rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] px-3 pb-2 pt-2.5 text-[0.875rem] text-[var(--text-primary)] outline-none transition-all focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)] ${adornment ? 'pr-10' : ''} ${className ?? ''}`}
        />
        <label
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-[var(--input-bg)] px-1 text-[0.875rem] text-[var(--text-muted)] transition-all
            peer-focus:top-0 peer-focus:text-[0.6875rem] peer-focus:text-[var(--accent)]
            peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[0.6875rem]"
        >
          {label} {required && <span className="text-[var(--error)]">*</span>}
        </label>
        {adornment && (
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 text-[var(--text-muted)]">
            {adornment}
          </div>
        )}
      </div>
      {hint && <p className="mt-1.5 text-[0.75rem] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  required?: boolean;
  hint?: string;
  options: { value: string; label: string }[];
}

// Select no mesmo visual "outlined" do Field, com rótulo pousado na borda e chevron.
export function SelectField({ label, required, hint, options, className, ...props }: SelectFieldProps) {
  return (
    <div>
      <div className="relative">
        <select {...props} className={`${controlBase} appearance-none pr-10 ${className ?? ''}`}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <label className={restingLabel}>
          {label} {required && <span className="text-[var(--error)]">*</span>}
        </label>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
      </div>
      {hint && <p className="mt-1.5 text-[0.75rem] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  required?: boolean;
  hint?: string;
}

// Textarea no mesmo visual "outlined" do Field, com rótulo pousado na borda.
export function TextareaField({ label, required, hint, className, ...props }: TextareaFieldProps) {
  return (
    <div>
      <div className="relative">
        <textarea {...props} className={`${controlBase} resize-y ${className ?? ''}`} />
        <label className={restingLabel}>
          {label} {required && <span className="text-[var(--error)]">*</span>}
        </label>
      </div>
      {hint && <p className="mt-1.5 text-[0.75rem] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}
