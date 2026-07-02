import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { useClientUnits } from '@/hooks/use-client-units';

// Aviso multi-segmento (decisão #11): unidades de ramos distintos → avisa, NÃO bloqueia.
// Reaproveita a mesma checagem da F5a (segmentos das ClientUnit da oportunidade).
export function MultiSegmentWarning({ opportunityId }: { opportunityId: string }) {
  const { t } = useTranslation();
  const { data: units = [] } = useClientUnits(opportunityId);
  const multiSegment = useMemo(() => new Set(units.map((u) => u.segment)).size > 1, [units]);

  if (!multiSegment) return null;

  return (
    <div className="mb-5 flex items-start gap-2 rounded-[8px] border border-[var(--warning,var(--accent))] bg-[var(--accent-light)] px-4 py-3 text-[0.8125rem] text-[var(--text-primary)]">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning,var(--accent))]" />
      <span>{t('scope.multiSegmentWarning')}</span>
    </div>
  );
}
