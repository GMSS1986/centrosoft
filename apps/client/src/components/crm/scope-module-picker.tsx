import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import type { ModuleDTO, RoutineDTO } from '@app/shared';

interface Props {
  modules: ModuleDTO[];
  routines: RoutineDTO[];
  selected: string[]; // ids de rotina selecionados (resolvidos)
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}

// Montagem de escopo: marcar um MÓDULO inclui todas as rotinas 'standard' dele; as 'extra'
// entram por marcação individual (decisão de seleção jul/2026).
export function ScopeModulePicker({ modules, routines, selected, onChange, disabled }: Props) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const sel = useMemo(() => new Set(selected), [selected]);

  const byModule = useMemo(() => {
    const map = new Map<string, { standard: RoutineDTO[]; extra: RoutineDTO[] }>();
    for (const r of routines) {
      const g = map.get(r.module) ?? { standard: [], extra: [] };
      (r.scopeType === 'extra' ? g.extra : g.standard).push(r);
      map.set(r.module, g);
    }
    return map;
  }, [routines]);

  // Ao carregar uma seleção herdada (ex.: escopo montado na entrevista, muitas vezes só de rotinas
  // `extra` que não marcam o módulo), abre uma vez os módulos que têm rotina selecionada — senão a
  // seleção fica invisível sob módulos recolhidos.
  const autoExpanded = useRef(false);
  useEffect(() => {
    if (autoExpanded.current || selected.length === 0 || routines.length === 0) return;
    const withSel = new Set<string>();
    for (const r of routines) if (sel.has(r._id)) withSel.add(r.module);
    if (withSel.size) {
      setExpanded((prev) => new Set([...prev, ...withSel]));
      autoExpanded.current = true;
    }
  }, [selected, routines, sel]);

  const emit = (next: Set<string>) => onChange([...next]);

  const toggleModule = (moduleId: string) => {
    const g = byModule.get(moduleId);
    if (!g || g.standard.length === 0) return;
    const next = new Set(sel);
    const allIn = g.standard.every((r) => next.has(r._id));
    g.standard.forEach((r) => (allIn ? next.delete(r._id) : next.add(r._id)));
    emit(next);
  };

  const toggleRoutine = (id: string) => {
    const next = new Set(sel);
    next.has(id) ? next.delete(id) : next.add(id);
    emit(next);
  };

  const toggleExpand = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
      <h2 className="mb-4 text-[1rem] font-semibold text-[var(--text-primary)]">{t('scope.selectScope')}</h2>
      <div className="flex flex-col gap-1">
        {modules.map((m) => {
          const g = byModule.get(m._id) ?? { standard: [], extra: [] };
          const moduleChecked = g.standard.length > 0 && g.standard.every((r) => sel.has(r._id));
          const selCount = [...g.standard, ...g.extra].filter((r) => sel.has(r._id)).length;
          const isOpen = expanded.has(m._id);
          return (
            <div key={m._id} className="rounded-[8px] border border-[var(--border)]">
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => toggleExpand(m._id)}
                  className="text-[var(--text-muted)] hover:text-[var(--accent)]"
                  title={t('scope.toggleRoutines')}
                >
                  <ChevronRight className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                </button>
                <input
                  type="checkbox"
                  checked={moduleChecked}
                  disabled={disabled || g.standard.length === 0}
                  onChange={() => toggleModule(m._id)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span className="flex-1 text-[0.875rem] font-medium text-[var(--text-primary)]">{m.name}</span>
                {selCount > 0 && (
                  <span className="rounded-[4px] bg-[var(--accent)] px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white">
                    {t('scope.selectedCount', { n: selCount })}
                  </span>
                )}
                <span className="text-[0.75rem] text-[var(--text-muted)]">
                  {t('scope.routineCount', { standard: g.standard.length, extra: g.extra.length })}
                </span>
              </div>

              {isOpen && (
                <div className="flex flex-col gap-1 border-t border-[var(--border)] px-3 py-2">
                  {[...g.standard, ...g.extra].map((r) => (
                    <label key={r._id} className="flex items-center gap-2 py-1 text-[0.8125rem] text-[var(--text-primary)]">
                      <input
                        type="checkbox"
                        checked={sel.has(r._id)}
                        disabled={disabled}
                        onChange={() => toggleRoutine(r._id)}
                        className="h-3.5 w-3.5 accent-[var(--accent)]"
                      />
                      <span className="flex-1">{r.name}</span>
                      {r.scopeType === 'extra' && (
                        <span className="rounded-[4px] bg-[var(--accent-light)] px-1.5 py-0.5 text-[0.6875rem] text-[var(--accent)]">
                          {t('scope.extra')}
                        </span>
                      )}
                      <span className="text-[0.75rem] tabular-nums text-[var(--text-muted)]">{r.hours}h</span>
                    </label>
                  ))}
                  {g.standard.length + g.extra.length === 0 && (
                    <p className="py-1 text-[0.75rem] text-[var(--text-muted)]">{t('scope.noRoutines')}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {modules.length === 0 && <p className="text-[0.875rem] text-[var(--text-muted)]">{t('scope.noModules')}</p>}
      </div>
    </div>
  );
}
