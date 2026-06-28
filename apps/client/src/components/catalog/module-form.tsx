import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ModuleDTO } from '@app/shared';
import type { ModuleInput } from '@/services/module.service';
import { Field } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';

interface ModuleFormProps {
  initial?: ModuleDTO;
  isPending?: boolean;
  onSubmit: (input: ModuleInput) => void;
  onCancel: () => void;
}

export function ModuleForm({ initial, isPending, onSubmit, onCancel }: ModuleFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [functionalArea, setFunctionalArea] = useState(initial?.functionalArea ?? '');
  const [prereqs, setPrereqs] = useState((initial?.prereqs ?? []).join(', '));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          code,
          name,
          functionalArea,
          prereqs: prereqs.split(',').map((s) => s.trim()).filter(Boolean),
        });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <Field label={t('catalog.code')} required value={code} onChange={(e) => setCode(e.target.value)} />
        <Field label={t('catalog.name')} required value={name} onChange={(e) => setName(e.target.value)} />
        <Field
          label={t('catalog.functionalArea')}
          value={functionalArea}
          onChange={(e) => setFunctionalArea(e.target.value)}
        />
        <Field
          label={t('catalog.prereqs')}
          hint={t('catalog.prereqsHint')}
          value={prereqs}
          onChange={(e) => setPrereqs(e.target.value)}
        />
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
