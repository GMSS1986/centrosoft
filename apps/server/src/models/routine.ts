import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { Complexity, ScopeType, ImplStage, WorkLocation } from '@app/shared';

export interface IRoutine extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  module: Types.ObjectId; // rotina pertence a um módulo (catálogo de 2 níveis)
  code: string;
  name: string;
  scopeType: ScopeType; // padrão (entra na base) ou extra (adicional)
  hours: number; // horas estimadas — editável conforme a experiência real
  stage: ImplStage; // etapa da metodologia em que a rotina é entregue
  location: WorkLocation; // onsite (Cliente) · remote (Online) · both (qualquer formato)
  requiresUser: boolean; // exige participação do usuário?
  clientResponsible: boolean; // execução é responsabilidade do cliente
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
    module: { type: Schema.Types.ObjectId, ref: 'Module', required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    scopeType: { type: String, enum: ['standard', 'extra'], default: 'standard' },
    hours: { type: Number, default: 0 },
    stage: {
      type: String,
      enum: ['levantamento', 'parametrizacao', 'treinamento', 'homologacao', 'limpeza', 'golive'],
      default: 'parametrizacao',
    },
    location: { type: String, enum: ['onsite', 'remote', 'both'], default: 'remote' },
    requiresUser: { type: Boolean, default: false },
    clientResponsible: { type: Boolean, default: false },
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
