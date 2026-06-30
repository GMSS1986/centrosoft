import { ArrowDown, ArrowUp, ArrowUpDown, ListTree, Pencil, Trash2 } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

export interface Column<T> {
  key: string;
  label: string;
  /** Colunas são ordenáveis por padrão; passe `false` para desabilitar. */
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  render: (row: T) => ReactNode;
  /** Valor usado na ordenação. Default: `row[key]`. */
  sortValue?: (row: T) => string | number | boolean | null | undefined;
}

type SortDir = 'asc' | 'desc';

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  initialSortKey?: string;
  initialSortDir?: SortDir;
  /** Ação de "abrir/ver filhos" (ex.: rotinas de um módulo). Ícone à esquerda das demais. */
  onView?: (row: T) => void;
  /** Tooltip do botão de `onView`. */
  viewTitle?: string;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  actionsLabel: string;
}

const alignCls = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;

function compare(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

// Tabela genérica em cartão branco: cabeçalho ordenável (todas as colunas), linhas zebradas no hover e coluna de ações.
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  initialSortKey,
  initialSortDir = 'asc',
  onView,
  viewTitle,
  onEdit,
  onDelete,
  actionsLabel,
}: DataTableProps<T>) {
  const hasActions = !!onView || !!onEdit || !!onDelete;
  const [sort, setSort] = useState<{ key: string; dir: SortDir } | null>(
    initialSortKey ? { key: initialSortKey, dir: initialSortDir } : null,
  );

  const isSortable = (col: Column<T>) => col.sortable !== false;

  function toggleSort(col: Column<T>) {
    if (!isSortable(col)) return;
    setSort((prev) =>
      prev?.key === col.key
        ? { key: col.key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key: col.key, dir: 'asc' },
    );
  }

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const value = col.sortValue ?? ((row: T) => (row as Record<string, unknown>)[col.key]);
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => factor * compare(value(a), value(b)));
  }, [rows, columns, sort]);

  return (
    <div className="overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]">
      <table className="w-full border-collapse text-[0.875rem]">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {columns.map((col) => {
              const sortable = isSortable(col);
              const activeSort = sort?.key === col.key;
              const SortIcon = !activeSort ? ArrowUpDown : sort?.dir === 'asc' ? ArrowUp : ArrowDown;
              return (
                <th
                  key={col.key}
                  className={`px-5 py-3.5 text-[0.75rem] font-semibold uppercase tracking-wide text-[var(--text-muted)] ${alignCls[col.align ?? 'left']}`}
                >
                  <button
                    type="button"
                    disabled={!sortable}
                    onClick={() => toggleSort(col)}
                    className={`inline-flex items-center gap-1 ${sortable ? 'cursor-pointer hover:text-[var(--text-secondary)]' : 'cursor-default'}`}
                  >
                    {col.label}
                    {sortable && (
                      <SortIcon
                        className={`h-3 w-3 ${activeSort ? 'text-[var(--accent)]' : 'text-[var(--text-disabled)]'}`}
                      />
                    )}
                  </button>
                </th>
              );
            })}
            {hasActions && (
              <th className="px-5 py-3.5 text-right text-[0.75rem] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {actionsLabel}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row) => (
            <tr
              key={getRowId(row)}
              className="border-b border-[var(--border-light)] transition-colors last:border-0 hover:bg-[var(--surface-light)]"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-5 py-4 text-[var(--text-secondary)] ${alignCls[col.align ?? 'left']}`}
                >
                  {col.render(row)}
                </td>
              ))}
              {hasActions && (
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {onView && (
                      <button
                        onClick={() => onView(row)}
                        title={viewTitle}
                        className="rounded-[6px] p-1.5 text-[var(--accent)] hover:bg-[var(--surface-light)]"
                      >
                        <ListTree className="h-4 w-4" />
                      </button>
                    )}
                    {onEdit && (
                      <button
                        onClick={() => onEdit(row)}
                        className="rounded-[6px] p-1.5 text-[var(--info)] hover:bg-[var(--surface-light)]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(row)}
                        className="rounded-[6px] p-1.5 text-[var(--error)] hover:bg-[var(--surface-light)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
