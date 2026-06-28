import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IModule extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  name: string;
  code: string;
  functionalArea: string;
  prereqs: string[];
  is_deleted: boolean; // soft delete (padrão do projeto)
  createdAt: Date;
  updatedAt: Date;
}

const moduleSchema = new Schema<IModule>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true },
    code: { type: String, required: true },
    functionalArea: { type: String, default: '' },
    prereqs: { type: [String], default: [] },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// `code` único por empresa (ignora soft-deletados).
moduleSchema.index({ company: 1, code: 1 }, { unique: true, partialFilterExpression: { is_deleted: false } });

export const Module = mongoose.model<IModule>('Module', moduleSchema);
