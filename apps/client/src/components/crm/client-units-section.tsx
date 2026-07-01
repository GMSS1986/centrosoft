import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import type { ClientUnitDTO } from '@app/shared';
import {
  useClientUnits,
  useCreateClientUnit,
  useUpdateClientUnit,
  useDeleteClientUnit,
} from '@/hooks/use-client-units';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { ClientUnitForm, type ClientUnitValues } from './client-unit-form';

// Seção de unidades/CNPJs da oportunidade + aviso multi-segmento (decisão #11: avisa, não bloqueia).
export function ClientUnitsSection({ opportunityId }: { opportunityId: string }) {
  const { t } = useTranslation();
  const { data: units = [] } = useClientUnits(opportunityId);
  const createUnit = useCreateClientUnit();
  const updateUnit = useUpdateClientUnit();
  const deleteUnit = useDeleteClientUnit();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const multiSegment = useMemo(() => new Set(units.map((u) => u.segment)).size > 1, [units]);

  const save = (values: ClientUnitValues, id?: string) => {
    const opts = {
      onSuccess: () => {
        toast.success(t('crm.savedUnit'));
        setAdding(false);
        setEditingId(null);
      },
    };
    if (id) updateUnit.mutate({ id, input: values }, opts);
    else createUnit.mutate({ opportunityId, ...values }, opts);
  };

  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[1rem] font-semibold text-[var(--text-primary)]">{t('crm.clientUnits')}</h2>
        {!adding && (
          <button
            onClick={() => { setAdding(true); setEditingId(null); }}
            className="inline-flex items-center gap-2 rounded-[8px] border border-[var(--accent)] px-4 py-2 text-[0.8125rem] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)]"
          >
            <Plus className="h-4 w-4" /> {t('crm.addUnit')}
          </button>
        )}
      </div>

      {multiSegment && (
        <div className="mb-4 flex items-start gap-2 rounded-[8px] border border-[var(--warning,var(--accent))] bg-[var(--accent-light)] px-4 py-3 text-[0.8125rem] text-[var(--text-primary)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning,var(--accent))]" />
          <span>{t('crm.multiSegmentWarning')}</span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {units.map((u: ClientUnitDTO) =>
          editingId === u._id ? (
            <ClientUnitForm key={u._id} initial={u} isPending={updateUnit.isPending} onSubmit={(v) => save(v, u._id)} onCancel={() => setEditingId(null)} />
          ) : (
            <div key={u._id} className="flex items-center gap-3 rounded-[8px] border border-[var(--border)] px-4 py-3">
              <div className="flex-1">
                <p className="text-[0.875rem] font-medium text-[var(--text-primary)]">{u.cnpj || t('crm.noCnpj')}</p>
                <p className="text-[0.75rem] text-[var(--text-muted)]">
                  {u.uf || '—'} · {t(`crm.segment_${u.segment}`)} · {t(`crm.regime_${u.taxRegime}`)}
                </p>
              </div>
              <button onClick={() => { setEditingId(u._id); setAdding(false); }} className="text-[var(--text-muted)] hover:text-[var(--accent)]" title={t('common.edit')}><Pencil className="h-4 w-4" /></button>
              <button onClick={() => setDeleteTarget(u._id)} className="text-[var(--text-muted)] hover:text-[var(--error)]" title={t('common.delete')}><Trash2 className="h-4 w-4" /></button>
            </div>
          ),
        )}
        {adding && <ClientUnitForm isPending={createUnit.isPending} onSubmit={(v) => save(v)} onCancel={() => setAdding(false)} />}
        {units.length === 0 && !adding && <p className="text-[0.875rem] text-[var(--text-muted)]">{t('crm.noUnits')}</p>}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('common.confirmTitle')}
        message={t('crm.confirmDeleteUnit')}
        variant="danger"
        confirmLabel={t('common.delete')}
        isPending={deleteUnit.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteUnit.mutate(deleteTarget, { onSuccess: () => toast.success(t('crm.deletedUnit')) });
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
