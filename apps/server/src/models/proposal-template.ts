import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { TemplateKind } from '@app/shared';

export interface IProposalTemplate extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  kind: TemplateKind; // premissas | nao_escopo | cliente_padrao
  title: string;
  body: string; // texto contratual (viaja como snapshot na proposta em F5)
  version: number; // incrementa a cada save do rascunho
  active: boolean; // o template vigente do seu kind (consumido na geração da proposta)
  final: boolean; // travado/imutável — só se muda criando um novo template
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const proposalTemplateSchema = new Schema<IProposalTemplate>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    kind: {
      type: String,
      enum: ['premissas', 'nao_escopo', 'cliente_padrao'],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    body: { type: String, default: '' },
    version: { type: Number, default: 1 },
    active: { type: Boolean, default: false },
    final: { type: Boolean, default: false },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ProposalTemplate = mongoose.model<IProposalTemplate>(
  'ProposalTemplate',
  proposalTemplateSchema,
);
