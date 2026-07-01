import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProposalTemplateDTO, TemplateKind } from '@app/shared';
import type { ProposalTemplateInput } from '@/services/proposal-template.service';
import { Field, SelectField, TextareaField } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';

interface TemplateFormProps {
  initial?: ProposalTemplateDTO;
  isPending?: boolean;
  onSubmit: (input: ProposalTemplateInput) => void;
  onCancel: () => void;
}

export function TemplateForm({ initial, isPending, onSubmit, onCancel }: TemplateFormProps) {
  const { t } = useTranslation();
  const isEdit = !!initial;
  const [kind, setKind] = useState<TemplateKind>(initial?.kind ?? 'premissas');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ kind, title, body });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <SelectField
          label={t('commercial.kind')}
          value={kind}
          disabled={isEdit}
          onChange={(e) => setKind(e.target.value as TemplateKind)}
          hint={isEdit ? t('commercial.kindLocked') : t('commercial.kindHint')}
          options={[
            { value: 'premissas', label: t('commercial.kind_premissas') },
            { value: 'nao_escopo', label: t('commercial.kind_nao_escopo') },
            { value: 'cliente_padrao', label: t('commercial.kind_cliente_padrao') },
          ]}
        />
        <Field label={t('commercial.templateTitle')} required value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="md:col-span-2">
          <TextareaField label={t('commercial.templateBody')} hint={t('commercial.templateBodyHint')} rows={10} value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
      </div>
      <div className="mt-8">
        <FormFooter cancelLabel={t('common.cancel')} saveLabel={t('common.save')} onCancel={onCancel} isPending={isPending} />
      </div>
    </form>
  );
}
