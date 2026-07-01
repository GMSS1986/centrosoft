import { useTranslation } from 'react-i18next';
import type { OpportunityDTO } from '@app/shared';

interface OpportunityCardProps {
  opportunity: OpportunityDTO;
  onOpen: () => void;
  onDragStart: () => void;
}

// Card arrastável do Kanban (drag nativo HTML5). Clique abre o detalhe.
export function OpportunityCard({ opportunity, onOpen, onDragStart }: OpportunityCardProps) {
  const { t } = useTranslation();
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onOpen}
      className="cursor-pointer rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--accent)]"
    >
      <p className="text-[0.875rem] font-medium text-[var(--text-primary)]">{opportunity.clientName}</p>
      <p className="mt-1 text-[0.75rem] text-[var(--text-muted)]">
        {t('crm.updatedAt')} {new Date(opportunity.updatedAt).toLocaleDateString()}
      </p>
    </div>
  );
}
