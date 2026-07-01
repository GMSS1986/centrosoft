import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUp, ArrowDown, Trash2, Check, X, Pencil, Trophy, XCircle } from 'lucide-react';
import type { PipelineStageDTO } from '@app/shared';

interface StageRowProps {
  stage: PipelineStageDTO;
  isFirst: boolean;
  isLast: boolean;
  onMove: (dir: -1 | 1) => void;
  onRename: (name: string) => void;
  onToggle: (patch: { isWon?: boolean; isLost?: boolean }) => void;
  onDelete: () => void;
}

// Linha de uma etapa na gestão do funil: reordenar, renomear, marcar ganho/perda, excluir.
export function StageRow({ stage, isFirst, isLast, onMove, onRename, onToggle, onDelete }: StageRowProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(stage.name);

  const iconBtn = 'flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-muted)] transition-colors hover:bg-[var(--accent-light)] hover:text-[var(--accent)] disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <div className="flex items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
      <div className="flex flex-col">
        <button className={iconBtn} disabled={isFirst} onClick={() => onMove(-1)} title={t('crm.moveUp')}><ArrowUp className="h-4 w-4" /></button>
        <button className={iconBtn} disabled={isLast} onClick={() => onMove(1)} title={t('crm.moveDown')}><ArrowDown className="h-4 w-4" /></button>
      </div>

      {editing ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (onRename(name), setEditing(false))}
          className="flex-1 rounded-[6px] border border-[var(--input-border)] bg-[var(--input-bg)] px-2 py-1 text-[0.875rem] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
        />
      ) : (
        <span className="flex-1 text-[0.875rem] font-medium text-[var(--text-primary)]">{stage.name}</span>
      )}

      <button className={`${iconBtn} ${stage.isWon ? 'text-[var(--success,var(--accent))]' : ''}`} onClick={() => onToggle({ isWon: !stage.isWon })} title={t('crm.markWon')}><Trophy className="h-4 w-4" /></button>
      <button className={`${iconBtn} ${stage.isLost ? 'text-[var(--error)]' : ''}`} onClick={() => onToggle({ isLost: !stage.isLost })} title={t('crm.markLost')}><XCircle className="h-4 w-4" /></button>

      {editing ? (
        <>
          <button className={iconBtn} onClick={() => (onRename(name), setEditing(false))} title={t('common.save')}><Check className="h-4 w-4" /></button>
          <button className={iconBtn} onClick={() => (setName(stage.name), setEditing(false))} title={t('common.cancel')}><X className="h-4 w-4" /></button>
        </>
      ) : (
        <button className={iconBtn} onClick={() => setEditing(true)} title={t('common.edit')}><Pencil className="h-4 w-4" /></button>
      )}
      <button className={`${iconBtn} hover:text-[var(--error)]`} onClick={onDelete} title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}
