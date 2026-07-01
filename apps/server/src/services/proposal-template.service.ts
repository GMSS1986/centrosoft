import { ProposalTemplate, type IProposalTemplate } from '../models/index.js';
import type { TemplateKind } from '@app/shared';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface TemplateInput {
  companyId: string;
  kind: TemplateKind;
  title: string;
  body?: string;
}

interface ListTemplatesInput {
  companyId: string;
  kind?: TemplateKind;
}

export const proposalTemplateService = {
  async create(input: TemplateInput): Promise<IProposalTemplate> {
    return ProposalTemplate.create({
      company: input.companyId,
      kind: input.kind,
      title: input.title,
      body: input.body ?? '',
      version: 1,
      active: false,
      final: false,
    });
  },

  async list(input: ListTemplatesInput): Promise<IProposalTemplate[]> {
    const query: Record<string, unknown> = { company: input.companyId, is_deleted: false };
    if (input.kind) query.kind = input.kind;
    return ProposalTemplate.find(query).sort({ kind: 1, updatedAt: -1 });
  },

  async get(id: string, companyId: string): Promise<IProposalTemplate | null> {
    return ProposalTemplate.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  // Só rascunhos são editáveis — versões finais são imutáveis. Cada save incrementa a versão.
  async update(id: string, companyId: string, data: Record<string, unknown>): Promise<IProposalTemplate | null> {
    const doc = await ProposalTemplate.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!doc) return null;
    if (doc.final) {
      throw Object.assign(new Error('Versão final é imutável'), { statusCode: 409 });
    }
    // Campos protegidos nunca vêm do input (kind é imutável após criar; version/active/final via ações).
    const { company, _id, is_deleted, kind, version, active, final, ...safe } = data;
    return ProposalTemplate.findOneAndUpdate(
      { _id: id, company: companyId },
      { $set: safe, $inc: { version: 1 } },
      { new: true },
    );
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await ProposalTemplate.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },

  // Finalizar = travar a versão (imutável) e torná-la a vigente do seu kind
  // (desativa as demais do mesmo kind). A partir daqui só se muda criando um novo template.
  async finalize(id: string, companyId: string): Promise<IProposalTemplate | null> {
    const doc = await ProposalTemplate.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!doc) return null;
    if (doc.final) {
      throw Object.assign(new Error('Template já está finalizado'), { statusCode: 409 });
    }
    // Desativa os outros do mesmo kind — só um ativo por kind.
    await ProposalTemplate.updateMany(
      { company: companyId, kind: doc.kind, _id: { $ne: doc._id }, is_deleted: false },
      { $set: { active: false } },
    );
    doc.final = true;
    doc.active = true;
    await doc.save();
    return doc;
  },
};
