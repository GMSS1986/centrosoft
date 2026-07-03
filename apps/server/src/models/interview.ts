import mongoose, { Schema, type Document, type Types } from 'mongoose';

// Entrevista IA de uma oportunidade (F6): transcript da conversa + custo acumulado (teto por
// oportunidade, risco C). As respostas estruturadas vivem no model Answer; aqui fica o chat.

interface IChatMessage {
  role: 'user' | 'assistant';
  content: string;
  at: Date;
}

const chatMessageSchema = new Schema<IChatMessage>(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

export interface IInterview extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  opportunity: Types.ObjectId; // ref Opportunity (uma entrevista por oportunidade)
  questionnaire: Types.ObjectId; // ref Questionnaire (versão publicada usada)
  questionnaireVersion: number;
  messages: IChatMessage[]; // transcript user/assistant
  inputTokens: number;
  outputTokens: number;
  costUsd: number; // custo acumulado (guarda do teto)
  status: 'active' | 'completed';
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const interviewSchema = new Schema<IInterview>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    opportunity: { type: Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
    questionnaire: { type: Schema.Types.ObjectId, ref: 'Questionnaire', required: true },
    questionnaireVersion: { type: Number, default: 0 },
    messages: { type: [chatMessageSchema], default: [] },
    inputTokens: { type: Number, default: 0 },
    outputTokens: { type: Number, default: 0 },
    costUsd: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Uma entrevista por oportunidade.
interviewSchema.index({ company: 1, opportunity: 1 }, { unique: true, partialFilterExpression: { is_deleted: false } });

export const Interview = mongoose.model<IInterview>('Interview', interviewSchema);
