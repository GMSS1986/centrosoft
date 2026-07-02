import { useTranslation } from 'react-i18next';
import type { ProposalScopeDTO } from '@app/shared';

const brl = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
const hrs = (n: number) => `${new Intl.NumberFormat('pt-BR').format(n)} h`;

// Decomposição explicável do preço (motor determinístico do .xlsm). Cada parcela mostra
// origem × valor; 'hours' é exibido em horas, as demais em R$.
export function PriceBreakdown({ scope }: { scope: ProposalScopeDTO }) {
  const { t } = useTranslation();

  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
      <h2 className="mb-4 text-[1rem] font-semibold text-[var(--text-primary)]">{t('scope.breakdown')}</h2>

      <div className="flex flex-col divide-y divide-[var(--border)]">
        {scope.breakdown.map((item, i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-2.5">
            <div>
              <p className="text-[0.875rem] font-medium text-[var(--text-primary)]">{item.label}</p>
              {item.detail && <p className="text-[0.75rem] text-[var(--text-muted)]">{item.detail}</p>}
            </div>
            <span className="shrink-0 text-[0.875rem] tabular-nums text-[var(--text-primary)]">
              {item.origin === 'hours' ? hrs(item.value) : brl(item.value)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-[8px] bg-[var(--accent-light)] px-4 py-3">
        <span className="text-[0.875rem] font-semibold text-[var(--text-primary)]">{t('scope.total')}</span>
        <span className="text-[1.125rem] font-bold tabular-nums text-[var(--accent)]">{brl(scope.totals.value)}</span>
      </div>

      <p className="mt-2 text-[0.75rem] text-[var(--text-muted)]">
        {t('scope.effectiveHours', { hours: hrs(scope.totals.effectiveHours) })}
      </p>
    </div>
  );
}
