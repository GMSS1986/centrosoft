import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FileText, Calculator, Percent, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';

// Hub do contexto comercial (F4): 3 cartões → Templates · Parâmetros de preço · Multiplicadores.
export function CommercialHubPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const cards = [
    { to: '/commercial/templates', icon: FileText, title: t('commercial.templates'), desc: t('commercial.templatesDesc') },
    { to: '/commercial/pricing', icon: Calculator, title: t('commercial.pricing'), desc: t('commercial.pricingDesc') },
    { to: '/commercial/multipliers', icon: Percent, title: t('commercial.multipliers'), desc: t('commercial.multipliersDesc') },
  ];

  return (
    <div>
      <PageHeader eyebrow={t('commercial.eyebrow')} title={t('commercial.title')} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {cards.map(({ to, icon: Icon, title, desc }) => (
          <button
            key={to}
            onClick={() => navigate(to)}
            className="group flex flex-col items-start rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 text-left shadow-[var(--shadow-card)] transition-colors hover:border-[var(--accent)]"
          >
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--accent-light)] text-[var(--accent)]">
              <Icon className="h-5 w-5" />
            </span>
            <span className="flex items-center gap-1 text-[1rem] font-semibold text-[var(--text-primary)]">
              {title}
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
            </span>
            <span className="mt-1 text-[0.8125rem] text-[var(--text-muted)]">{desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
