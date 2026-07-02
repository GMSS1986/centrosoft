import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useOpportunity } from '@/hooks/use-opportunities';
import { useModules } from '@/hooks/use-modules';
import { useRoutines } from '@/hooks/use-routines';
import { useMultipliers } from '@/hooks/use-multipliers';
import {
  useProposalScopes,
  useCreateProposalScope,
  useUpdateProposalScope,
  useGenerateProposalScope,
  useDownloadProposalPdf,
} from '@/hooks/use-proposal-scopes';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { MultiSelect } from '@/components/shared/multi-select';
import { Spinner } from '@/components/shared/spinner';
import { ScopeModulePicker } from '@/components/crm/scope-module-picker';
import { PriceBreakdown } from '@/components/crm/price-breakdown';
import { MultiSegmentWarning } from '@/components/crm/multi-segment-warning';
import { GenerateProposalBar } from '@/components/crm/generate-proposal-bar';

// Orquestra a montagem de escopo (F5b): seleção de rotinas + multiplicadores → motor de preço
// determinístico → snapshot ao gerar. A UI mora nos componentes de components/crm/.
export function ScopeBuilderPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: opp, isLoading } = useOpportunity(id);
  const { data: modules = [] } = useModules();
  const { data: routines = [] } = useRoutines();
  const { data: multipliers = [] } = useMultipliers();
  const { data: scopes = [] } = useProposalScopes(id);
  const createScope = useCreateProposalScope();
  const updateScope = useUpdateProposalScope();
  const generateScope = useGenerateProposalScope();
  const downloadPdf = useDownloadProposalPdf();

  const scope = scopes[0]; // proposta de trabalho da oportunidade (mais recente)
  const generated = scope?.status === 'generated';
  const [selectedRoutines, setSelectedRoutines] = useState<string[]>([]);
  const [selectedMultipliers, setSelectedMultipliers] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hidrata a seleção local a partir do snapshot uma única vez (não sobrescreve edição em curso).
  useEffect(() => {
    if (scope && !hydrated) {
      setSelectedRoutines(scope.lines.map((l) => l.routine));
      setSelectedMultipliers(scope.appliedMultipliers.map((m) => m.multiplier));
      setHydrated(true);
    }
  }, [scope, hydrated]);

  if (isLoading) return <Spinner />;
  if (!opp) return <p className="text-[0.875rem] text-[var(--text-muted)]">{t('crm.opportunityNotFound')}</p>;

  const save = () => {
    const input = {
      name: scope?.name ?? t('scope.defaultName', { client: opp.clientName }),
      routineIds: selectedRoutines,
      multiplierIds: selectedMultipliers,
    };
    const opts = { onSuccess: () => toast.success(t('scope.saved')), onError: () => toast.error(t('common.error')) };
    if (scope) updateScope.mutate({ id: scope._id, input }, opts);
    else createScope.mutate({ opportunityId: id, ...input }, opts);
  };

  const generate = () => {
    if (!scope) return;
    generateScope.mutate(scope._id, {
      onSuccess: () => toast.success(t('scope.generated')),
      onError: () => toast.error(t('common.error')),
    });
  };

  const download = () => {
    if (!scope) return;
    downloadPdf.mutate(
      { id: scope._id, filename: `proposta-v${scope.version}.pdf` },
      { onError: () => toast.error(t('common.error')) },
    );
  };

  return (
    <div>
      <FormPageHeader
        eyebrow={opp.clientName}
        title={t('scope.title')}
        backLabel={t('common.back')}
        onBack={() => navigate(`/crm/opportunities/${id}`)}
      />

      <MultiSegmentWarning opportunityId={id} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ScopeModulePicker
          modules={modules}
          routines={routines}
          selected={selectedRoutines}
          onChange={setSelectedRoutines}
          disabled={generated}
        />

        <div className="flex flex-col gap-5">
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
            <h2 className="mb-4 text-[1rem] font-semibold text-[var(--text-primary)]">{t('scope.multipliers')}</h2>
            <MultiSelect
              label={t('scope.multipliers')}
              options={multipliers.filter((m) => m.active).map((m) => ({ value: m._id, label: m.name, hint: `×${m.factor}` }))}
              selected={selectedMultipliers}
              onChange={setSelectedMultipliers}
              searchPlaceholder={t('scope.searchMultipliers')}
              emptyText={t('scope.noMultipliers')}
            />
          </div>
          {scope && <PriceBreakdown scope={scope} />}
        </div>
      </div>

      <GenerateProposalBar
        status={scope?.status}
        version={scope?.version ?? 0}
        isSaving={createScope.isPending || updateScope.isPending}
        isGenerating={generateScope.isPending}
        isDownloading={downloadPdf.isPending}
        canGenerate={!!scope}
        onSave={save}
        onGenerate={generate}
        onDownloadPdf={download}
      />
    </div>
  );
}
