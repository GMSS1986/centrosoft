import mongoose, { Schema, type Document, type Types } from 'mongoose';

// Entrada do histórico da oportunidade (mudança de etapa, notas).
interface IHistoryEntry {
  type: string; // 'created' | 'stage' | ...
  from?: string;
  to?: string;
  at: Date;
}

const historyEntrySchema = new Schema<IHistoryEntry>(
  {
    type: { type: String, required: true },
    from: { type: String },
    to: { type: String },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

export interface IOpportunity extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  clientName: string;
  owner: Types.ObjectId; // dono comercial (ref User)
  stage: Types.ObjectId; // etapa atual do funil (ref PipelineStage)
  history: IHistoryEntry[];
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const opportunitySchema = new Schema<IOpportunity>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    clientName: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    stage: { type: Schema.Types.ObjectId, ref: 'PipelineStage', required: true, index: true },
    history: { type: [historyEntrySchema], default: [] },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Opportunity = mongoose.model<IOpportunity>('Opportunity', opportunitySchema);
