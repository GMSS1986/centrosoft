import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { QuestionType, QuestionnaireStatus } from '@app/shared';

// Snapshot de pergunta congelado no publish — torna a versão imutável mesmo que a
// Question original seja editada/removida depois (a entrevista IA referencia a versão).
interface IQuestionSnapshot {
  question: Types.ObjectId;
  text: string;
  type: QuestionType;
  weight: number;
  applicabilityTags: string[];
  suggestedRoutine: Types.ObjectId | null;
}

export interface IQuestionnaire extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  name: string;
  version: number; // 0 = rascunho; 1,2,3… = versões publicadas
  status: QuestionnaireStatus;
  questions: Types.ObjectId[]; // refs de Question (edição vive no rascunho)
  questionsSnapshot: IQuestionSnapshot[]; // congelado no publish
  profileFilter: string;
  conditionalLogic: unknown; // JSON livre para ramificação da entrevista (F6)
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const snapshotSchema = new Schema<IQuestionSnapshot>(
  {
    question: { type: Schema.Types.ObjectId, ref: 'Question' },
    text: { type: String, default: '' },
    type: { type: String, enum: ['closed', 'consultative'], default: 'closed' },
    weight: { type: Number, default: 1 },
    applicabilityTags: { type: [String], default: [] },
    suggestedRoutine: { type: Schema.Types.ObjectId, ref: 'Routine', default: null },
  },
  { _id: false },
);

const questionnaireSchema = new Schema<IQuestionnaire>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true },
    version: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    questionsSnapshot: { type: [snapshotSchema], default: [] },
    profileFilter: { type: String, default: '' },
    conditionalLogic: { type: Schema.Types.Mixed, default: {} },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Questionnaire = mongoose.model<IQuestionnaire>('Questionnaire', questionnaireSchema);
