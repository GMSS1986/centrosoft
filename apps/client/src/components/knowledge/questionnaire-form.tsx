import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { QuestionnaireDTO } from '@app/shared';
import type { QuestionnaireInput } from '@/services/questionnaire.service';
import { useQuestions } from '@/hooks/use-questions';
import { Field, TextareaField } from '@/components/shared/field';
import { MultiSelect } from '@/components/shared/multi-select';
import { FormFooter } from '@/components/shared/form-footer';

interface QuestionnaireFormProps {
  initial?: QuestionnaireDTO;
  isPending?: boolean;
  onSubmit: (input: QuestionnaireInput) => void;
  onCancel: () => void;
}

const stringifyLogic = (v: unknown) => (v && Object.keys(v as object).length ? JSON.stringify(v, null, 2) : '');

export function QuestionnaireForm({ initial, isPending, onSubmit, onCancel }: QuestionnaireFormProps) {
  const { t } = useTranslation();
  const { data: questions = [] } = useQuestions();
  const [name, setName] = useState(initial?.name ?? '');
  const [profileFilter, setProfileFilter] = useState(initial?.profileFilter ?? '');
  const [selected, setSelected] = useState<string[]>(initial?.questions ?? []);
  const [logic, setLogic] = useState(stringifyLogic(initial?.conditionalLogic));
  const [logicError, setLogicError] = useState('');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        let conditionalLogic: unknown = {};
        if (logic.trim()) {
          try {
            conditionalLogic = JSON.parse(logic);
          } catch {
            setLogicError(t('knowledge.logicInvalid'));
            return;
          }
        }
        setLogicError('');
        onSubmit({ name, profileFilter, questions: selected, conditionalLogic });
      }}
      className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
        <Field label={t('knowledge.questionnaireName')} required value={name} onChange={(e) => setName(e.target.value)} />
        <Field label={t('knowledge.profileFilter')} value={profileFilter} onChange={(e) => setProfileFilter(e.target.value)} />
        <div className="md:col-span-2">
          <MultiSelect
            label={t('knowledge.questions')}
            options={questions.map((q) => ({ value: q._id, label: q.text, hint: t(`knowledge.type${q.type === 'closed' ? 'Closed' : 'Consultative'}`) }))}
            selected={selected}
            onChange={setSelected}
            searchPlaceholder={t('knowledge.searchQuestions')}
            hint={t('knowledge.questionsHint')}
            emptyText={t('knowledge.noQuestions')}
          />
        </div>
        <div className="md:col-span-2">
          <TextareaField
            label={t('knowledge.conditionalLogic')}
            hint={logicError || t('knowledge.conditionalLogicHint')}
            rows={4}
            value={logic}
            onChange={(e) => setLogic(e.target.value)}
            className={logicError ? 'border-[var(--error)]' : ''}
          />
        </div>
      </div>
      <div className="mt-8">
        <FormFooter cancelLabel={t('common.cancel')} saveLabel={t('common.save')} onCancel={onCancel} isPending={isPending} />
      </div>
    </form>
  );
}
