import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Search, X, ChevronDown } from 'lucide-react';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { Field } from '@/components/shared/field';
import { Toggle } from '@/components/shared/toggle';
import { FormFooter } from '@/components/shared/form-footer';
import { TipNote } from '@/components/shared/tip-note';

const icon = 'h-4 w-4 cursor-pointer hover:text-[var(--text-primary)]';

// Tela-padrão de FORMULÁRIO: cabeçalho com Voltar + grid de campos + toggles + rodapé. Mock.
export function SectorFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [active, setActive] = useState(true);
  const [allRpas, setAllRpas] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(t('sectors.saved'));
    navigate('/sectors');
  };

  return (
    <div>
      <FormPageHeader
        eyebrow={t('sectors.eyebrow')}
        title={id ? t('sectors.edit') : t('sectors.new')}
        backLabel={t('common.back')}
        onBack={() => navigate('/sectors')}
      />

      <form
        onSubmit={submit}
        className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
      >
        <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
          <Field label={t('sectors.fName')} required hint={t('sectors.hName')} />
          <Field label={t('sectors.acronym')} hint={t('sectors.hAcronym')} />

          <Field
            label={t('sectors.businessUnit')}
            required
            hint={t('sectors.hBusinessUnit')}
            defaultValue="AGENCIA NACIONAL DE ASSISTENCIA TECNICA E EXTENSAO RURAL (ANATER)"
            adornment={<><X className={icon} /><Search className={icon} /></>}
          />
          <Field
            label={t('sectors.parent')}
            hint={t('sectors.hParent')}
            adornment={<ChevronDown className="h-4 w-4" />}
          />

          <Field label={t('sectors.owner')} hint={t('sectors.hOwner')} adornment={<Search className={icon} />} />
          <Field label={t('sectors.substitute')} hint={t('sectors.hSubstitute')} adornment={<Search className={icon} />} />

          <Field label={t('sectors.email')} type="email" hint={t('sectors.hEmail')} />
          <Field label={t('sectors.order')} type="number" defaultValue={0} hint={t('sectors.hOrder')} />

          <Toggle
            label={t('sectors.status')}
            checked={active}
            onChange={setActive}
            description={active ? t('sectors.active') : t('sectors.inactive')}
          />
          <Toggle
            label={t('sectors.allRpas')}
            checked={allRpas}
            onChange={setAllRpas}
            description={t('sectors.allRpasDesc')}
          />
        </div>

        <div className="mt-8">
          <FormFooter
            cancelLabel={t('common.cancel')}
            saveLabel={t('common.save')}
            onCancel={() => navigate('/sectors')}
          />
        </div>
      </form>

      <TipNote>
        <span>
          <strong>{t('sectors.tipLabel')}</strong> {t('sectors.tip')}
        </span>
      </TipNote>
    </div>
  );
}
