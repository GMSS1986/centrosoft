import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layers, HelpCircle, ClipboardList, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';

// Hub da base de conhecimento (F3): 3 cartões → Modalidades · Perguntas · Questionários.
export function KnowledgeHubPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const cards = [
    { to: '/knowledge/modalities', icon: Layers, title: t('knowledge.modalities'), desc: t('knowledge.modalitiesDesc') },
    { to: '/knowledge/questions', icon: HelpCircle, title: t('knowledge.questionsTitle'), desc: t('knowledge.questionsDesc') },
    { to: '/knowledge/questionnaires', icon: ClipboardList, title: t('knowledge.questionnaires'), desc: t('knowledge.questionnairesDesc') },
  ];

  return (
    <div>
      <PageHeader eyebrow={t('knowledge.eyebrow')} title={t('knowledge.title')} />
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
