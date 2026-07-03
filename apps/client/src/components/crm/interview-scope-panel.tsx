import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { RefreshCw, Sparkles } from 'lucide-react';
import { useProposalScopes } from '@/hooks/use-proposal-scopes';
import { useBuildScope, useRefineScope } from '@/hooks/use-interview';
import { PriceBreakdown } from './price-breakdown';
import { InterviewScopeTree } from './interview-scope-tree';

// Painel "escopo em construção" (F6b — sob demanda): monta o escopo pelas respostas capturadas
// (determinístico) e/ou refina com o agente LLM precificador. Reusa o PriceBreakdown da F5.
export function InterviewScopePanel({ opportunityId }: { opportunityId: string }) {
  const { t } = useTranslation();
  const { data: scopes = [] } = useProposalScopes(opportunityId);
  const build = useBuildScope();
  const refine = useRefineScope();
  const draft = scopes.find((s) => s.status === 'draft') ?? scopes[0];
  const busy = build.isPending || refine.isPending;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[0.9375rem] font-semibold text-[var(--text-primary)]">{t('interview.scopeTitle')}</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              build.mutate(opportunityId, {
                onSuccess: () => toast.success(t('interview.scopeBuilt')),
                onError: () => toast.error(t('common.error')),
              })
            }
            disabled={busy}
            title={t('interview.buildScope')}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--accent)] px-3 py-1.5 text-[0.75rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${build.isPending ? 'animate-spin' : ''}`} /> {t('interview.buildScope')}
          </button>
          <button
            onClick={() =>
              refine.mutate(opportunityId, {
                onSuccess: () => toast.success(t('interview.scopeRefined')),
                onError: (e) => toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error || t('common.error')),
              })
            }
            disabled={busy}
            title={t('interview.refineScope')}
            className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--accent)] px-3 py-1.5 text-[0.75rem] font-semibold text-white transition-colors hover:opacity-90 disabled:opacity-50"
          >
            <Sparkles className={`h-3.5 w-3.5 ${refine.isPending ? 'animate-pulse' : ''}`} /> {t('interview.refineScope')}
          </button>
        </div>
      </div>

      <p className="text-[0.6875rem] text-[var(--text-muted)]">{t('interview.autoScopeHint')}</p>

      {draft ? (
        <>
          <InterviewScopeTree scope={draft} />
          <PriceBreakdown scope={draft} />
        </>
      ) : (
        <p className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 text-[0.8125rem] text-[var(--text-muted)]">
          {t('interview.noScopeYet')}
        </p>
      )}
    </div>
  );
}
