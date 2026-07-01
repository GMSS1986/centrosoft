import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ModalityDTO } from '@app/shared';
import type { ModalityInput } from '@/services/modality.service';
import { useModules } from '@/hooks/use-modules';
import { Field, TextareaField } from '@/components/shared/field';
import { MultiSelect } from '@/components/shared/multi-select';
import { FormFooter } from '@/components/shared/form-footer';

interface ModalityFormProps {
  initial?: ModalityDTO;
  isPending?: boolean;
  onSubmit: (input: ModalityInput) => void;
  onCancel: () => void;
}

export function ModalityForm({ initial, isPending, onSubmit, onCancel }: ModalityFormProps) {
  const { t } = useTranslation();
  const { data: modules = [] } = useModules();
  const [name, setName] = useState(initial?.name ?? '');
  const [targetProfile, setTargetProfile] = useState(initial?.targetProfile ?? '');
  const [selectedModules, setSelectedModules] = useState<string[]>(initial?.modules ?? []);
  const [description, setDescription] = useState(initial?.description ?? '');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ name, targetProfile, modules: selectedModules, description });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <Field label={t('knowledge.modalityName')} required value={name} onChange={(e) => setName(e.target.value)} />
        <Field label={t('knowledge.targetProfile')} value={targetProfile} onChange={(e) => setTargetProfile(e.target.value)} />
        <div className="md:col-span-2">
          <MultiSelect
            label={t('knowledge.modules')}
            options={modules.map((m) => ({ value: m._id, label: m.name, hint: m.code }))}
            selected={selectedModules}
            onChange={setSelectedModules}
            searchPlaceholder={t('knowledge.searchModules')}
            hint={t('knowledge.modulesHint')}
          />
        </div>
        <div className="md:col-span-2">
          <TextareaField
            label={t('knowledge.description')}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-8">
        <FormFooter cancelLabel={t('common.cancel')} saveLabel={t('common.save')} onCancel={onCancel} isPending={isPending} />
      </div>
    </form>
  );
}
