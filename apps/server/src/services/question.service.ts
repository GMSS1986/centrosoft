import { Question, type IQuestion } from '../models/index.js';
import type { QuestionType } from '@app/shared';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface QuestionInput {
  companyId: string;
  text: string;
  type?: QuestionType;
  applicabilityTags?: string[];
  suggestedRoutine?: string | null;
  weight?: number;
}

interface ListQuestionsInput {
  companyId: string;
  type?: QuestionType;
}

export const questionService = {
  async create(input: QuestionInput): Promise<IQuestion> {
    return Question.create({
      company: input.companyId,
      text: input.text,
      type: input.type ?? 'closed',
      applicabilityTags: input.applicabilityTags ?? [],
      suggestedRoutine: input.suggestedRoutine ?? null,
      weight: input.weight ?? 1,
    });
  },

  async list(input: ListQuestionsInput): Promise<IQuestion[]> {
    const query: Record<string, unknown> = { company: input.companyId, is_deleted: false };
    if (input.type) query.type = input.type;
    return Question.find(query).sort({ createdAt: -1 });
  },

  async get(id: string, companyId: string): Promise<IQuestion | null> {
    return Question.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Record<string, unknown>): Promise<IQuestion | null> {
    const { company, _id, is_deleted, ...safe } = data;
    return Question.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: safe },
      { new: true },
    );
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Question.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
