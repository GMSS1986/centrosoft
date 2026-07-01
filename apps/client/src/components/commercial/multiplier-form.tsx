import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { MultiplierDTO } from '@app/shared';
import type { MultiplierInput } from '@/services/multiplier.service';
import { Field, SelectField } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';

interface MultiplierFormProps {
  initial?: MultiplierDTO;
  isPending?: boolean;
  onSubmit: (input: MultiplierInput) => void;
  onCancel: () => void;
}

export function MultiplierForm({ initial, isPending, onSubmit, onCancel }: MultiplierFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initial?.name ?? '');
  const [factor, setFactor] = useState(initial?.factor ?? 1);
  const [condition, setCondition] = useState(initial?.condition ?? '');
  const [active, setActive] = useState(initial?.active ?? true);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ name, factor, condition, active });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <Field label={t('commercial.multiplierName')} required value={name} onChange={(e) => setName(e.target.value)} />
        <Field label={t('commercial.factor')} type="number" step="0.01" min="0" value={factor} onChange={(e) => setFactor(Number(e.target.value))} hint={t('commercial.factorHint')} />
        <div className="md:col-span-2">
          <Field label={t('commercial.condition')} value={condition} onChange={(e) => setCondition(e.target.value)} hint={t('commercial.conditionHint')} />
        </div>
        <SelectField
          label={t('commercial.activeLabel')}
          value={active ? 'true' : 'false'}
          onChange={(e) => setActive(e.target.value === 'true')}
          options={[
            { value: 'true', label: t('commercial.activeYes') },
            { value: 'false', label: t('commercial.activeNo') },
          ]}
        />
      </div>
      <div className="mt-8">
        <FormFooter cancelLabel={t('common.cancel')} saveLabel={t('common.save')} onCancel={onCancel} isPending={isPending} />
      </div>
    </form>
  );
}
