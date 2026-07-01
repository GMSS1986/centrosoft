import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { QuestionType } from '@app/shared';

export interface IQuestion extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  text: string;
  type: QuestionType; // fechada (não chama LLM) vs consultiva
  applicabilityTags: string[]; // tags para filtrar quando a pergunta se aplica
  suggestedRoutine: Types.ObjectId | null; // liga pergunta → rotina do catálogo
  weight: number;
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestion>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    text: { type: String, required: true },
    type: { type: String, enum: ['closed', 'consultative'], default: 'closed' },
    applicabilityTags: { type: [String], default: [] },
    suggestedRoutine: { type: Schema.Types.ObjectId, ref: 'Routine', default: null },
    weight: { type: Number, default: 1 },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Question = mongoose.model<IQuestion>('Question', questionSchema);
