import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SubareaDTO } from '@app/shared';
import type { SubareaInput } from '@/services/subarea.service';
import { Field } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';

interface SubareaFormProps {
  moduleId: string;
  initial?: SubareaDTO;
  isPending?: boolean;
  onSubmit: (input: SubareaInput) => void;
  onCancel: () => void;
}

export function SubareaForm({ moduleId, initial, isPending, onSubmit, onCancel }: SubareaFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [order, setOrder] = useState(initial?.order ?? 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ module: initial?.module ?? moduleId, code, name, order });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <Field label={t('catalog.code')} required value={code} onChange={(e) => setCode(e.target.value)} />
        <Field label={t('catalog.name')} required value={name} onChange={(e) => setName(e.target.value)} />
        <Field
          label={t('catalog.order')}
          type="number"
          value={order}
          onChange={(e) => setOrder(Number(e.target.value))}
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
