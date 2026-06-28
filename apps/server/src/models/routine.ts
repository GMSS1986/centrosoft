import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { Complexity } from '@app/shared';

export interface IRoutine extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  subarea: Types.ObjectId; // rotina pertence a uma subárea
  code: string;
  name: string;
  paramHours: number; // horas de parametrização
  trainHours: number; // horas de treinamento
  complexity: Complexity;
  implNotes: string; // notas de implantação
  realHoursAccum: number; // ◆ flywheel: horas reais acumuladas (alimentado na Fase 5/F8)
  is_deleted: boolean; // soft delete (padrão do projeto)
  createdAt: Date;
  updatedAt: Date;
}

const routineSchema = new Schema<IRoutine>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    subarea: { type: Schema.Types.ObjectId, ref: 'Subarea', required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    paramHours: { type: Number, default: 0 },
    trainHours: { type: Number, default: 0 },
    complexity: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    implNotes: { type: String, default: '' },
    realHoursAccum: { type: Number, default: 0 },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// `code` único por empresa (ignora soft-deletados).
routineSchema.index({ company: 1, code: 1 }, { unique: true, partialFilterExpression: { is_deleted: false } });

export const Routine = mongoose.model<IRoutine>('Routine', routineSchema);
