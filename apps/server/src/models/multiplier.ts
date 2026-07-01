import mongoose, { Schema, type Document, type Types } from 'mongoose';

// Multiplicador — camada OPCIONAL sobre o preço-base (decisão #4). Cada parcela
// aplicada é explicável na UI. `condition` é texto livre nesta fase (regime/segmento
// estruturado fica para F5).
export interface IMultiplier extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  name: string;
  factor: number; // fator multiplicador (ex.: 1.15 = +15%)
  condition: string; // quando se aplica (texto livre)
  active: boolean;
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const multiplierSchema = new Schema<IMultiplier>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true },
    factor: { type: Number, default: 1 },
    condition: { type: String, default: '' },
    active: { type: Boolean, default: true },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Multiplier = mongoose.model<IMultiplier>('Multiplier', multiplierSchema);
