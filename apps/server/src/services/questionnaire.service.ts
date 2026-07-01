import { Questionnaire, Question, type IQuestionnaire } from '../models/index.js';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface QuestionnaireInput {
  companyId: string;
  name: string;
  questions?: string[];
  profileFilter?: string;
  conditionalLogic?: unknown;
}

export const questionnaireService = {
  // Sempre nasce como rascunho (version 0). Versões publicadas só vêm do publish().
  async create(input: QuestionnaireInput): Promise<IQuestionnaire> {
    return Questionnaire.create({
      company: input.companyId,
      name: input.name,
      version: 0,
      status: 'draft',
      questions: input.questions ?? [],
      profileFilter: input.profileFilter ?? '',
      conditionalLogic: input.conditionalLogic ?? {},
    });
  },

  async list(companyId: string): Promise<IQuestionnaire[]> {
    return Questionnaire.find({ company: companyId, is_deleted: false }).sort({ name: 1, version: 1 });
  },

  async get(id: string, companyId: string): Promise<IQuestionnaire | null> {
    return Questionnaire.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  // Só rascunhos são editáveis — versões publicadas são imutáveis.
  async update(id: string, companyId: string, data: Record<string, unknown>): Promise<IQuestionnaire | null> {
    const doc = await Questionnaire.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!doc) return null;
    if (doc.status === 'published') {
      throw Object.assign(new Error('Versão publicada é imutável'), { statusCode: 409 });
    }
    // Campos protegidos nunca vêm do input.
    const { company, _id, is_deleted, version, status, questionsSnapshot, ...safe } = data;
    return Questionnaire.findOneAndUpdate({ _id: id, company: companyId }, { $set: safe }, { new: true });
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Questionnaire.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },

  // Publicar = congelar uma versão imutável (snapshot das perguntas). O rascunho continua editável.
  async publish(id: string, companyId: string): Promise<IQuestionnaire | null> {
    const draft = await Questionnaire.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!draft) return null;
    if (draft.status !== 'draft') {
      throw Object.assign(new Error('Apenas rascunhos podem ser publicados'), { statusCode: 409 });
    }

    const questions = await Question.find({
      _id: { $in: draft.questions },
      company: companyId,
      is_deleted: false,
    });
    if (questions.length === 0) {
      throw Object.assign(new Error('Questionário sem perguntas para publicar'), { statusCode: 400 });
    }

    // Preserva a ordem das perguntas do rascunho.
    const byId = new Map(questions.map((q) => [String(q._id), q]));
    const snapshot = draft.questions
      .map((qid) => byId.get(String(qid)))
      .filter((q): q is NonNullable<typeof q> => !!q)
      .map((q) => ({
        question: q._id,
        text: q.text,
        type: q.type,
        weight: q.weight,
        applicabilityTags: q.applicabilityTags,
        suggestedRoutine: q.suggestedRoutine,
      }));

    // Próxima versão = maior versão publicada deste questionário (por nome) + 1.
    const last = await Questionnaire.findOne({
      company: companyId,
      name: draft.name,
      status: 'published',
      is_deleted: false,
    }).sort({ version: -1 });
    const nextVersion = (last?.version ?? 0) + 1;

    return Questionnaire.create({
      company: companyId,
      name: draft.name,
      version: nextVersion,
      status: 'published',
      questions: draft.questions,
      questionsSnapshot: snapshot,
      profileFilter: draft.profileFilter,
      conditionalLogic: draft.conditionalLogic,
    });
  },
};
