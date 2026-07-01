import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePricingConfig, useUpdatePricingConfig } from '@/hooks/use-pricing-config';
import { PageHeader } from '@/components/shared/page-header';
import { Field } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';
import { Spinner } from '@/components/shared/spinner';

// Parâmetros de preço (singleton por empresa). % e incrementos são exibidos como
// percentual (×100) e reconvertidos em fração (÷100) ao salvar.
export function PricingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: config, isLoading } = usePricingConfig();
  const updateConfig = useUpdatePricingConfig();

  const [hourRateConsulting, setHourRateConsulting] = useState(0);
  const [hourRateGP, setHourRateGP] = useState(0);
  const [gpPercent, setGpPercent] = useState(0);
  const [unitIncrementFirst, setUnitIncrementFirst] = useState(0);
  const [unitIncrementNext, setUnitIncrementNext] = useState(0);

  useEffect(() => {
    if (!config) return;
    setHourRateConsulting(config.hourRateConsulting);
    setHourRateGP(config.hourRateGP);
    setGpPercent(config.gpPercent * 100);
    setUnitIncrementFirst(config.unitIncrementFirst * 100);
    setUnitIncrementNext(config.unitIncrementNext * 100);
  }, [config]);

  if (isLoading) return <Spinner />;

  return (
    <div>
      <PageHeader
        eyebrow={t('commercial.eyebrow')}
        title={t('commercial.pricing')}
        back={{ label: t('common.back'), onClick: () => navigate('/commercial') }}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateConfig.mutate(
            {
              hourRateConsulting,
              hourRateGP,
              gpPercent: gpPercent / 100,
              unitIncrementFirst: unitIncrementFirst / 100,
              unitIncrementNext: unitIncrementNext / 100,
            },
            { onSuccess: () => toast.success(t('commercial.savedPricing')) },
          );
        }}
        className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
      >
        <p className="mb-6 text-[0.8125rem] text-[var(--text-muted)]">{t('commercial.pricingHint')}</p>
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
          <Field label={t('commercial.hourRateConsulting')} type="number" step="0.01" min="0" value={hourRateConsulting} onChange={(e) => setHourRateConsulting(Number(e.target.value))} hint={t('commercial.hourRateHint')} />
          <Field label={t('commercial.hourRateGP')} type="number" step="0.01" min="0" value={hourRateGP} onChange={(e) => setHourRateGP(Number(e.target.value))} hint={t('commercial.hourRateHint')} />
          <Field label={t('commercial.gpPercent')} type="number" step="0.1" min="0" max="100" value={gpPercent} onChange={(e) => setGpPercent(Number(e.target.value))} hint={t('commercial.percentHint')} />
          <div />
          <Field label={t('commercial.unitIncrementFirst')} type="number" step="0.1" min="0" max="100" value={unitIncrementFirst} onChange={(e) => setUnitIncrementFirst(Number(e.target.value))} hint={t('commercial.incrementFirstHint')} />
          <Field label={t('commercial.unitIncrementNext')} type="number" step="0.1" min="0" max="100" value={unitIncrementNext} onChange={(e) => setUnitIncrementNext(Number(e.target.value))} hint={t('commercial.incrementNextHint')} />
        </div>
        <div className="mt-8">
          <FormFooter cancelLabel={t('common.back')} saveLabel={t('common.save')} onCancel={() => navigate('/commercial')} isPending={updateConfig.isPending} />
        </div>
      </form>
    </div>
  );
}
