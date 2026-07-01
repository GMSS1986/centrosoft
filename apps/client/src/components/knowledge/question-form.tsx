import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { QuestionDTO, QuestionType } from '@app/shared';
import type { QuestionInput } from '@/services/question.service';
import { useRoutines } from '@/hooks/use-routines';
import { Field, SelectField, TextareaField } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';

interface QuestionFormProps {
  initial?: QuestionDTO;
  isPending?: boolean;
  onSubmit: (input: QuestionInput) => void;
  onCancel: () => void;
}

export function QuestionForm({ initial, isPending, onSubmit, onCancel }: QuestionFormProps) {
  const { t } = useTranslation();
  const { data: routines = [] } = useRoutines();
  const [text, setText] = useState(initial?.text ?? '');
  const [type, setType] = useState<QuestionType>(initial?.type ?? 'closed');
  const [weight, setWeight] = useState(initial?.weight ?? 1);
  const [tags, setTags] = useState((initial?.applicabilityTags ?? []).join(', '));
  const [suggestedRoutine, setSuggestedRoutine] = useState(initial?.suggestedRoutine ?? '');

  const routineOptions = [
    { value: '', label: t('knowledge.noRoutine') },
    ...routines.map((r) => ({ value: r._id, label: `${r.code} — ${r.name}` })),
  ];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          text,
          type,
          weight,
          applicabilityTags: tags.split(',').map((s) => s.trim()).filter(Boolean),
          suggestedRoutine: suggestedRoutine || null,
        });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <TextareaField label={t('knowledge.questionText')} required rows={2} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <SelectField
          label={t('knowledge.questionType')}
          value={type}
          onChange={(e) => setType(e.target.value as QuestionType)}
          options={[
            { value: 'closed', label: t('knowledge.typeClosed') },
            { value: 'consultative', label: t('knowledge.typeConsultative') },
          ]}
        />
        <Field label={t('knowledge.weight')} type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
        <SelectField
          label={t('knowledge.suggestedRoutine')}
          value={suggestedRoutine ?? ''}
          onChange={(e) => setSuggestedRoutine(e.target.value)}
          options={routineOptions}
          hint={t('knowledge.suggestedRoutineHint')}
        />
        <Field label={t('knowledge.tags')} hint={t('knowledge.tagsHint')} value={tags} onChange={(e) => setTags(e.target.value)} />
      </div>
      <div className="mt-8">
        <FormFooter cancelLabel={t('common.cancel')} saveLabel={t('common.save')} onCancel={onCancel} isPending={isPending} />
      </div>
    </form>
  );
}
