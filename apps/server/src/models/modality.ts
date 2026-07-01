import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IModality extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  name: string;
  description: string;
  modules: Types.ObjectId[]; // módulos do catálogo que compõem a modalidade
  targetProfile: string; // perfil de cliente-alvo
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const modalitySchema = new Schema<IModality>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    modules: [{ type: Schema.Types.ObjectId, ref: 'Module' }],
    targetProfile: { type: String, default: '' },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Modality = mongoose.model<IModality>('Modality', modalitySchema);
