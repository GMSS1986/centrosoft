import mongoose, { Schema, type Document, type Types } from 'mongoose';

// Etapa do funil comercial — cadastro DINÂMICO (não enum). O admin cria/reordena as
// colunas do Kanban sem desenvolvimento. isWon/isLost marcam etapas terminais (métricas F10).
export interface IPipelineStage extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  name: string;
  order: number; // posição da coluna no Kanban
  isWon: boolean; // etapa terminal de ganho
  isLost: boolean; // etapa terminal de perda
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const pipelineStageSchema = new Schema<IPipelineStage>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true },
    order: { type: Number, default: 0 },
    isWon: { type: Boolean, default: false },
    isLost: { type: Boolean, default: false },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const PipelineStage = mongoose.model<IPipelineStage>('PipelineStage', pipelineStageSchema);
