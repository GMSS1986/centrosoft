import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RoutineDTO, Complexity, ScopeType, ImplStage, WorkLocation } from '@app/shared';
import type { RoutineInput } from '@/services/routine.service';
import { Field, SelectField, TextareaField } from '@/components/shared/field';
import { Toggle } from '@/components/shared/toggle';
import { FormFooter } from '@/components/shared/form-footer';

interface RoutineFormProps {
  moduleId: string;
  initial?: RoutineDTO;
  isPending?: boolean;
  onSubmit: (input: RoutineInput) => void;
  onCancel: () => void;
}

const STAGES: ImplStage[] = ['levantamento', 'parametrizacao', 'treinamento', 'homologacao', 'limpeza', 'golive'];

export function RoutineForm({ moduleId, initial, isPending, onSubmit, onCancel }: RoutineFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [scopeType, setScopeType] = useState<ScopeType>(initial?.scopeType ?? 'standard');
  const [hours, setHours] = useState(initial?.hours ?? 0);
  const [stage, setStage] = useState<ImplStage>(initial?.stage ?? 'parametrizacao');
  const [location, setLocation] = useState<WorkLocation>(initial?.location ?? 'remote');
  const [requiresUser, setRequiresUser] = useState(initial?.requiresUser ?? false);
  const [clientResponsible, setClientResponsible] = useState(initial?.clientResponsible ?? false);
  const [complexity, setComplexity] = useState<Complexity>(initial?.complexity ?? 'medium');
  const [implNotes, setImplNotes] = useState(initial?.implNotes ?? '');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          module: initial?.module ?? moduleId,
          code,
          name,
          scopeType,
          hours,
          stage,
          location,
          requiresUser,
          clientResponsible,
          complexity,
          implNotes,
        });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <Field label={t('catalog.code')} required value={code} onChange={(e) => setCode(e.target.value)} />
        <Field label={t('catalog.name')} required value={name} onChange={(e) => setName(e.target.value)} />
        <SelectField
          label={t('catalog.scopeType')}
          value={scopeType}
          onChange={(e) => setScopeType(e.target.value as ScopeType)}
          options={[
            { value: 'standard', label: t('catalog.scopeStandard') },
            { value: 'extra', label: t('catalog.scopeExtra') },
          ]}
        />
        <Field
          label={t('catalog.hours')}
          type="number"
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
        />
        <SelectField
          label={t('catalog.stage')}
          value={stage}
          onChange={(e) => setStage(e.target.value as ImplStage)}
          options={STAGES.map((s) => ({ value: s, label: t(`catalog.stage_${s}`) }))}
        />
        <SelectField
          label={t('catalog.location')}
          value={location}
          onChange={(e) => setLocation(e.target.value as WorkLocation)}
          options={[
            { value: 'onsite', label: t('catalog.locationOnsite') },
            { value: 'remote', label: t('catalog.locationRemote') },
            { value: 'both', label: t('catalog.locationBoth') },
          ]}
        />
        <SelectField
          label={t('catalog.complexity')}
          value={complexity}
          onChange={(e) => setComplexity(e.target.value as Complexity)}
          options={[
            { value: 'low', label: t('catalog.complexityLow') },
            { value: 'medium', label: t('catalog.complexityMedium') },
            { value: 'high', label: t('catalog.complexityHigh') },
          ]}
        />
        <Toggle
          label={t('catalog.requiresUser')}
          checked={requiresUser}
          onChange={setRequiresUser}
          description={t('catalog.requiresUserHint')}
        />
        <Toggle
          label={t('catalog.clientResponsible')}
          checked={clientResponsible}
          onChange={setClientResponsible}
          description={t('catalog.clientResponsibleHint')}
        />
        <div className="md:col-span-2">
          <TextareaField
            label={t('catalog.implNotes')}
            rows={3}
            value={implNotes}
            onChange={(e) => setImplNotes(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-8">
        <FormFooter
          cancelLabel={t('common.cancel')}
          saveLabel={t('common.save')}
          onCancel={onCancel}
          isPending={isPending}
        />
      </div>
    </form>
  );
}
