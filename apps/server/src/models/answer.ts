import mongoose, { Schema, type Document, type Types } from 'mongoose';

// Resposta estruturada capturada na entrevista IA (F6). Uma por (oportunidade × pergunta),
// referenciando a versão do questionário publicado. `capturedRules` guarda regras de negócio
// que o agente entrevistador extraiu da conversa.
export interface IAnswer extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  opportunity: Types.ObjectId; // ref Opportunity
  question: Types.ObjectId; // ref Question (da versão publicada)
  questionnaireVersion: number;
  value: unknown; // resposta (texto/estruturada)
  attachments: string[]; // anexos/evidências (F6c)
  capturedRules: string; // regras/observações capturadas pelo agente
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const answerSchema = new Schema<IAnswer>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    opportunity: { type: Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
    question: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    questionnaireVersion: { type: Number, default: 0 },
    value: { type: Schema.Types.Mixed, default: null },
    attachments: { type: [String], default: [] },
    capturedRules: { type: String, default: '' },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Uma resposta por pergunta dentro da oportunidade (o agente faz upsert ao capturar/revisar).
answerSchema.index({ company: 1, opportunity: 1, question: 1 }, { unique: true });

export const Answer = mongoose.model<IAnswer>('Answer', answerSchema);
