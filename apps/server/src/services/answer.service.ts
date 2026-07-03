import { Answer, type IAnswer } from '../models/index.js';

// Service Layer: respostas estruturadas da entrevista. Upsert por (oportunidade × pergunta).

interface UpsertAnswerInput {
  companyId: string;
  opportunityId: string;
  questionId: string;
  questionnaireVersion: number;
  value: unknown;
  capturedRules?: string;
}

export const answerService = {
  // Grava/atualiza a resposta de uma pergunta (o agente chama ao capturar ou revisar).
  async upsert(input: UpsertAnswerInput): Promise<IAnswer> {
    return Answer.findOneAndUpdate(
      { company: input.companyId, opportunity: input.opportunityId, question: input.questionId },
      {
        $set: {
          value: input.value,
          questionnaireVersion: input.questionnaireVersion,
          capturedRules: input.capturedRules ?? '',
          is_deleted: false,
        },
        $setOnInsert: {
          company: input.companyId,
          opportunity: input.opportunityId,
          question: input.questionId,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
  },

  async list(companyId: string, opportunityId: string): Promise<IAnswer[]> {
    return Answer.find({ company: companyId, opportunity: opportunityId, is_deleted: false }).sort({ createdAt: 1 });
  },
};
