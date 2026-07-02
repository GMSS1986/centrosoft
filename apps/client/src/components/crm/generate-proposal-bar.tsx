import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, FileCheck2, Lock, Download } from 'lucide-react';
import type { ProposalScopeStatus } from '@app/shared';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';

interface Props {
  status?: ProposalScopeStatus; // undefined = ainda não salvo
  version: number;
  isSaving: boolean;
  isGenerating: boolean;
  isDownloading: boolean;
  canGenerate: boolean; // rascunho já salvo
  onSave: () => void;
  onGenerate: () => void;
  onDownloadPdf: () => void;
}

// Rodapé de ações da montagem de escopo. Gerar congela o snapshot (decisão #10) → confirmação.
export function GenerateProposalBar({ status, version, isSaving, isGenerating, isDownloading, canGenerate, onSave, onGenerate, onDownloadPdf }: Props) {
  const { t } = useTranslation();
  const [confirm, setConfirm] = useState(false);
  const generated = status === 'generated';

  return (
    <div className="sticky bottom-0 mt-5 flex items-center justify-between gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-6 py-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-2 text-[0.8125rem]">
        {generated ? (
          <>
            <Lock className="h-4 w-4 text-[var(--accent)]" />
            <span className="font-semibold text-[var(--text-primary)]">
              {t('scope.generatedVersion', { version })}
            </span>
          </>
        ) : (
          <span className="text-[var(--text-muted)]">{t('scope.draftStatus')}</span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {generated ? (
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isDownloading}
            className="inline-flex items-center gap-2 rounded-[8px] bg-[var(--accent)] px-4 py-2 text-[0.8125rem] font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> {t('scope.downloadPdf')}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--accent)] px-4 py-2 text-[0.8125rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)] disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> {t('scope.saveDraft')}
            </button>
            <button
              type="button"
              onClick={() => setConfirm(true)}
              disabled={isGenerating || !canGenerate}
              className="inline-flex items-center gap-2 rounded-[8px] bg-[var(--accent)] px-4 py-2 text-[0.8125rem] font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-50"
            >
              <FileCheck2 className="h-4 w-4" /> {t('scope.generate')}
            </button>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        title={t('scope.confirmGenerateTitle')}
        message={t('scope.confirmGenerate')}
        confirmLabel={t('scope.generate')}
        isPending={isGenerating}
        onConfirm={() => {
          onGenerate();
          setConfirm(false);
        }}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}
