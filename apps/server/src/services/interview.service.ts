import { Interview, Opportunity, Questionnaire, type IInterview } from '../models/index.js';
import { answerService } from './answer.service.js';

// Service Layer: entrevista IA (transcript + custo). A execução do turno (streaming) vive na
// rota; aqui ficam getOrCreate/get/persistência. Query escopada por company.

const GREETING =
  'Olá! Sou o assistente comercial e vou conduzir uma breve entrevista para montar o escopo do projeto. ' +
  'Podemos começar? Se preferir, já me conte um pouco sobre a operação da empresa.';

export const interviewService = {
  // Garante a entrevista da oportunidade. Usa o questionário publicado mais recente da empresa;
  // se não houver, erro claro (a base de conhecimento precisa estar publicada — F3).
  async getOrCreate(companyId: string, opportunityId: string): Promise<IInterview> {
    const opp = await Opportunity.findOne({ _id: opportunityId, company: companyId, is_deleted: false });
    if (!opp) throw Object.assign(new Error('Oportunidade inválida'), { statusCode: 400 });

    const existing = await Interview.findOne({ company: companyId, opportunity: opportunityId, is_deleted: false });
    if (existing) return existing;

    const published = await Questionnaire.findOne({
      company: companyId,
      status: 'published',
      is_deleted: false,
    }).sort({ version: -1, updatedAt: -1 });
    if (!published) {
      throw Object.assign(new Error('Publique um questionário (F3) antes de iniciar a entrevista'), { statusCode: 400 });
    }

    return Interview.create({
      company: companyId,
      opportunity: opportunityId,
      questionnaire: published._id,
      questionnaireVersion: published.version,
      messages: [{ role: 'assistant', content: GREETING, at: new Date() }],
    });
  },

  async get(companyId: string, opportunityId: string): Promise<IInterview | null> {
    return Interview.findOne({ company: companyId, opportunity: opportunityId, is_deleted: false });
  },

  // Carrega o snapshot de perguntas da versão usada pela entrevista.
  async questionnaireFor(interview: IInterview) {
    return Questionnaire.findOne({ _id: interview.questionnaire, company: interview.company, is_deleted: false });
  },

  // Perguntas do questionário da entrevista + estado de resposta (F6c). Usado pelo formulário
  // objetivo (perguntas `closed` capturadas sem LLM). Retorna [] se a entrevista não existe.
  async listQuestions(companyId: string, opportunityId: string) {
    const interview = await this.get(companyId, opportunityId);
    if (!interview) return [];
    const questionnaire = await this.questionnaireFor(interview);
    const answers = await answerService.list(companyId, opportunityId);
    const byQuestion = new Map(answers.map((a) => [String(a.question), a]));
    return (questionnaire?.questionsSnapshot ?? []).map((q) => {
      const a = byQuestion.get(String(q.question));
      return {
        questionId: String(q.question),
        text: q.text,
        type: q.type,
        answered: !!a,
        value: a?.value ?? null,
        attachments: a?.attachments ?? [],
      };
    });
  },
};
