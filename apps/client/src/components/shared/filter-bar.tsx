import { Search, RefreshCw, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

interface SelectFilter {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

interface FilterBarProps {
  searchValue: string;
  searchPlaceholder: string;
  onSearchChange: (value: string) => void;
  select?: SelectFilter;
  searchLabel: string;
  onSearch?: () => void;
  onRefresh?: () => void;
  extra?: ReactNode;
}

// Barra de filtros em cartão: busca textual + select opcional + botões Buscar/atualizar.
export function FilterBar({
  searchValue,
  searchPlaceholder,
  onSearchChange,
  select,
  searchLabel,
  onSearch,
  onRefresh,
  extra,
}: FilterBarProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-5 py-4 shadow-[var(--shadow-card)]">
      <div className="relative min-w-[240px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] py-2.5 pl-10 pr-3 text-[0.875rem] text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)]"
        />
      </div>

      {select && (
        <label className="flex flex-col gap-1">
          <span className="text-[0.6875rem] text-[var(--text-muted)]">{select.label}</span>
          <div className="relative">
            <select
              value={select.value}
              onChange={(e) => select.onChange(e.target.value)}
              className="w-[240px] appearance-none rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] py-2.5 pl-3 pr-9 text-[0.875rem] text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)]"
            >
              {select.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          </div>
        </label>
      )}

      {extra}

      <button
        onClick={onSearch}
        className="rounded-[8px] border border-[var(--accent)] px-5 py-2.5 text-[0.875rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)]"
      >
        {searchLabel}
      </button>
      <button
        onClick={onRefresh}
        className="rounded-[8px] border border-[var(--input-border)] p-2.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-light)] hover:text-[var(--text-primary)]"
      >
        <RefreshCw className="h-4 w-4" />
      </button>
    </div>
  );
}
