import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { Segment, TaxRegime } from '@app/shared';

// Unidade/CNPJ do cliente numa oportunidade. Conta para o incremento por unidade no
// motor de preço (F5b). segment/taxRegime alimentam o filtro de escopo e o aviso multi-segmento.
export interface IClientUnit extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  opportunity: Types.ObjectId; // ref Opportunity
  cnpj: string;
  ie: string; // inscrição estadual
  uf: string;
  segment: Segment;
  taxRegime: TaxRegime;
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const clientUnitSchema = new Schema<IClientUnit>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    opportunity: { type: Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
    cnpj: { type: String, default: '' },
    ie: { type: String, default: '' },
    uf: { type: String, default: '' },
    segment: {
      type: String,
      enum: ['industria', 'comercio', 'distribuidora', 'servicos'],
      default: 'comercio',
    },
    taxRegime: { type: String, enum: ['simples', 'presumido', 'real'], default: 'simples' },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ClientUnit = mongoose.model<IClientUnit>('ClientUnit', clientUnitSchema);
