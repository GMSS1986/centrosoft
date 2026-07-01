import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ClientUnitDTO, Segment, TaxRegime } from '@app/shared';
import { Field, SelectField } from '@/components/shared/field';
import { FormFooter } from '@/components/shared/form-footer';

export interface ClientUnitValues {
  cnpj: string;
  ie: string;
  uf: string;
  segment: Segment;
  taxRegime: TaxRegime;
}

interface ClientUnitFormProps {
  initial?: ClientUnitDTO;
  isPending?: boolean;
  onSubmit: (values: ClientUnitValues) => void;
  onCancel: () => void;
}

// Form de uma unidade/CNPJ do cliente. segment/taxRegime alimentam o motor de preço (F5b).
export function ClientUnitForm({ initial, isPending, onSubmit, onCancel }: ClientUnitFormProps) {
  const { t } = useTranslation();
  const [cnpj, setCnpj] = useState(initial?.cnpj ?? '');
  const [ie, setIe] = useState(initial?.ie ?? '');
  const [uf, setUf] = useState(initial?.uf ?? '');
  const [segment, setSegment] = useState<Segment>(initial?.segment ?? 'comercio');
  const [taxRegime, setTaxRegime] = useState<TaxRegime>(initial?.taxRegime ?? 'simples');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ cnpj, ie, uf, segment, taxRegime });
      }}
      className="rounded-[8px] border border-[var(--border)] bg-[var(--background)] p-4"
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
        <Field label={t('crm.cnpj')} value={cnpj} onChange={(e) => setCnpj(e.target.value)} />
        <Field label={t('crm.ie')} value={ie} onChange={(e) => setIe(e.target.value)} />
        <Field label={t('crm.uf')} value={uf} onChange={(e) => setUf(e.target.value.toUpperCase())} maxLength={2} />
        <SelectField
          label={t('crm.segment')}
          value={segment}
          onChange={(e) => setSegment(e.target.value as Segment)}
          options={[
            { value: 'industria', label: t('crm.segment_industria') },
            { value: 'comercio', label: t('crm.segment_comercio') },
            { value: 'distribuidora', label: t('crm.segment_distribuidora') },
            { value: 'servicos', label: t('crm.segment_servicos') },
          ]}
        />
        <SelectField
          label={t('crm.taxRegime')}
          value={taxRegime}
          onChange={(e) => setTaxRegime(e.target.value as TaxRegime)}
          options={[
            { value: 'simples', label: t('crm.regime_simples') },
            { value: 'presumido', label: t('crm.regime_presumido') },
            { value: 'real', label: t('crm.regime_real') },
          ]}
        />
      </div>
      <div className="mt-5">
        <FormFooter cancelLabel={t('common.cancel')} saveLabel={t('common.save')} onCancel={onCancel} isPending={isPending} />
      </div>
    </form>
  );
}
