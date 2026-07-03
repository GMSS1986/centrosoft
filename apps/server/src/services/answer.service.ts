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

  // Anexa um arquivo (F6c) à resposta de uma pergunta — cria a Answer se ainda não existir
  // (anexo antes da resposta textual é válido). `key` é a chave de storage.
  async addAttachment(input: {
    companyId: string;
    opportunityId: string;
    questionId: string;
    questionnaireVersion: number;
    key: string;
  }): Promise<IAnswer> {
    return Answer.findOneAndUpdate(
      { company: input.companyId, opportunity: input.opportunityId, question: input.questionId },
      {
        $push: { attachments: input.key },
        $set: { questionnaireVersion: input.questionnaireVersion, is_deleted: false },
        $setOnInsert: { company: input.companyId, opportunity: input.opportunityId, question: input.questionId },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
  },

  // Remove o anexo de qualquer resposta da oportunidade que o contenha; retorna null se não achar.
  async removeAttachment(companyId: string, opportunityId: string, key: string): Promise<IAnswer | null> {
    return Answer.findOneAndUpdate(
      { company: companyId, opportunity: opportunityId, attachments: key, is_deleted: false },
      { $pull: { attachments: key } },
      { new: true },
    );
  },

  // Valida (escopado por company) que a key pertence a alguma resposta da oportunidade.
  async hasAttachment(companyId: string, opportunityId: string, key: string): Promise<boolean> {
    return !!(await Answer.exists({ company: companyId, opportunity: opportunityId, attachments: key, is_deleted: false }));
  },
};
