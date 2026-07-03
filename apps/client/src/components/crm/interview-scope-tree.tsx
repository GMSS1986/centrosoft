import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronRight, Layers } from 'lucide-react';
import type { ProposalScopeDTO, ScopeLine } from '@app/shared';
import { useModules } from '@/hooks/use-modules';

const hrs = (n: number) => `${new Intl.NumberFormat('pt-BR').format(n)} h`;

// Composição do escopo (F6c): as rotinas do rascunho agrupadas por MÓDULO, colapsável — o
// código da rotina (`MOD-040-R019`) dá o módulo; o nome vem de useModules. Mostra horas por
// rotina/módulo (0 h fica visível, explicando um preço zerado).
export function InterviewScopeTree({ scope }: { scope: ProposalScopeDTO }) {
  const { t } = useTranslation();
  const { data: modules = [] } = useModules();
  const [open, setOpen] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const groups = useMemo(() => {
    const nameByCode = new Map(modules.map((m) => [m.code, m.name]));
    const map = new Map<string, { code: string; name: string; lines: ScopeLine[]; hours: number }>();
    for (const line of scope.lines) {
      const code = line.code.match(/^(MOD-\d+)/)?.[1] ?? t('interview.scopeOther');
      const g = map.get(code) ?? { code, name: nameByCode.get(code) ?? code, lines: [], hours: 0 };
      g.lines.push(line);
      g.hours += line.hours;
      map.set(code, g);
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [scope.lines, modules, t]);

  if (!scope.lines.length) return null;

  const toggle = (code: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(code) ? next.delete(code) : next.add(code);
      return next;
    });

  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)]">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-left"
      >
        {open ? <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" /> : <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />}
        <Layers className="h-4 w-4 text-[var(--accent)]" />
        <span className="flex-1 text-[0.875rem] font-semibold text-[var(--text-primary)]">{t('interview.scopeComposition')}</span>
        <span className="text-[0.6875rem] text-[var(--text-muted)]">
          {t('interview.scopeCount', { routines: scope.lines.length, modules: groups.length })}
        </span>
      </button>

      {open && (
        <div className="flex flex-col divide-y divide-[var(--border)] border-t border-[var(--border)]">
          {groups.map((g) => (
            <div key={g.code}>
              <button onClick={() => toggle(g.code)} className="flex w-full items-center gap-2 px-4 py-2 text-left">
                {expanded.has(g.code) ? <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" /> : <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />}
                <span className="flex-1 text-[0.8125rem] font-medium text-[var(--text-primary)]">{g.name}</span>
                <span className="text-[0.6875rem] text-[var(--text-muted)]">{g.lines.length} · {hrs(g.hours)}</span>
              </button>
              {expanded.has(g.code) && (
                <ul className="flex flex-col gap-1 px-4 pb-2 pl-9">
                  {g.lines.map((l) => (
                    <li key={l.routine} className="flex items-center justify-between gap-2 text-[0.75rem] text-[var(--text-muted)]">
                      <span className="truncate" title={`${l.code} — ${l.name}`}>{l.name}</span>
                      <span className="shrink-0 tabular-nums">{hrs(l.hours)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
