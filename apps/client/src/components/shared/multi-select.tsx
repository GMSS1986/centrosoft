import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';

export interface MultiSelectOption {
  value: string;
  label: string;
  hint?: string; // texto secundário (ex.: código)
}

interface MultiSelectProps {
  label: string;
  options: MultiSelectOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  hint?: string;
  searchPlaceholder?: string;
  emptyText?: string;
}

// Seleção múltipla "outlined": rótulo na borda, busca e lista rolável de checkboxes.
// Usado para relações ref[] (ex.: módulos de uma modalidade, perguntas de um questionário).
export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  hint,
  searchPlaceholder,
  emptyText,
}: MultiSelectProps) {
  const [search, setSearch] = useState('');
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.hint ?? '').toLowerCase().includes(q),
    );
  }, [options, search]);

  function toggle(value: string) {
    if (selectedSet.has(value)) onChange(selected.filter((v) => v !== value));
    else onChange([...selected, value]);
  }

  return (
    <div>
      <div className="relative rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] pt-2.5">
        <label className="pointer-events-none absolute left-3 top-0 -translate-y-1/2 bg-[var(--input-bg)] px-1 text-[0.6875rem] text-[var(--text-muted)]">
          {label} {selected.length > 0 && <span className="text-[var(--accent)]">({selected.length})</span>}
        </label>

        <div className="relative px-2">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder ?? 'Buscar...'}
            className="w-full rounded-[6px] border border-[var(--input-border)] bg-[var(--surface)] py-1.5 pl-8 pr-3 text-[0.8125rem] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="mt-1.5 max-h-52 overflow-y-auto px-1 pb-1.5">
          {filtered.length === 0 ? (
            <p className="px-3 py-3 text-[0.8125rem] text-[var(--text-muted)]">{emptyText ?? 'Nada encontrado.'}</p>
          ) : (
            filtered.map((o) => {
              const on = selectedSet.has(o.value);
              return (
                <button
                  type="button"
                  key={o.value}
                  onClick={() => toggle(o.value)}
                  className="flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 text-left hover:bg-[var(--surface-light)]"
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${on ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--input-border)]'}`}
                  >
                    {on && <Check className="h-3 w-3" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-[var(--text-primary)]">
                    {o.label}
                    {o.hint && <span className="ml-2 text-[0.75rem] text-[var(--text-muted)]">{o.hint}</span>}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
      {hint && <p className="mt-1.5 text-[0.75rem] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}
