import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RoutineDTO, Complexity } from '@app/shared';
import type { RoutineInput } from '@/services/routine.service';
import { Field, SelectField, TextareaField } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';

interface RoutineFormProps {
  subareaId: string;
  initial?: RoutineDTO;
  isPending?: boolean;
  onSubmit: (input: RoutineInput) => void;
  onCancel: () => void;
}

export function RoutineForm({ subareaId, initial, isPending, onSubmit, onCancel }: RoutineFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [paramHours, setParamHours] = useState(initial?.paramHours ?? 0);
  const [trainHours, setTrainHours] = useState(initial?.trainHours ?? 0);
  const [complexity, setComplexity] = useState<Complexity>(initial?.complexity ?? 'medium');
  const [implNotes, setImplNotes] = useState(initial?.implNotes ?? '');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ subarea: initial?.subarea ?? subareaId, code, name, paramHours, trainHours, complexity, implNotes });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <Field label={t('catalog.code')} required value={code} onChange={(e) => setCode(e.target.value)} />
        <Field label={t('catalog.name')} required value={name} onChange={(e) => setName(e.target.value)} />
        <Field
          label={t('catalog.paramHours')}
          type="number"
          value={paramHours}
          onChange={(e) => setParamHours(Number(e.target.value))}
        />
        <Field
          label={t('catalog.trainHours')}
          type="number"
          value={trainHours}
          onChange={(e) => setTrainHours(Number(e.target.value))}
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
