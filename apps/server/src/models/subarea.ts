import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ISubarea extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  module: Types.ObjectId; // subárea pertence a um módulo
  code: string;
  name: string;
  order: number;
  is_deleted: boolean; // soft delete (padrão do projeto)
  createdAt: Date;
  updatedAt: Date;
}

const subareaSchema = new Schema<ISubarea>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    module: { type: Schema.Types.ObjectId, ref: 'Module', required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    order: { type: Number, default: 0 },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// `code` único por empresa (ignora soft-deletados).
subareaSchema.index({ company: 1, code: 1 }, { unique: true, partialFilterExpression: { is_deleted: false } });

export const Subarea = mongoose.model<ISubarea>('Subarea', subareaSchema);
