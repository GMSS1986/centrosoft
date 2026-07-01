import { useState } from 'react';
import type { OpportunityDTO, PipelineStageDTO } from '@app/shared';
import { Trophy, XCircle } from 'lucide-react';
import { OpportunityCard } from './opportunity-card';

interface KanbanColumnProps {
  stage: PipelineStageDTO;
  opportunities: OpportunityDTO[];
  onOpen: (id: string) => void;
  onDragStart: (id: string) => void;
  onDrop: (stageId: string) => void;
}

// Coluna do Kanban = uma etapa do funil. Zona de drop para mover cards de etapa.
export function KanbanColumn({ stage, opportunities, onOpen, onDragStart, onDrop }: KanbanColumnProps) {
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={() => {
        setOver(false);
        onDrop(stage._id);
      }}
      className={`flex w-72 shrink-0 flex-col rounded-[10px] border p-3 transition-colors ${over ? 'border-[var(--accent)] bg-[var(--accent-light)]' : 'border-[var(--border)] bg-[var(--background)]'}`}
    >
      <div className="mb-3 flex items-center gap-2 px-1">
        {stage.isWon && <Trophy className="h-4 w-4 text-[var(--success,var(--accent))]" />}
        {stage.isLost && <XCircle className="h-4 w-4 text-[var(--error)]" />}
        <span className="text-[0.875rem] font-semibold text-[var(--text-primary)]">{stage.name}</span>
        <span className="ml-auto rounded-full bg-[var(--surface)] px-2 py-0.5 text-[0.75rem] text-[var(--text-muted)]">
          {opportunities.length}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {opportunities.map((o) => (
          <OpportunityCard key={o._id} opportunity={o} onOpen={() => onOpen(o._id)} onDragStart={() => onDragStart(o._id)} />
        ))}
      </div>
    </div>
  );
}
