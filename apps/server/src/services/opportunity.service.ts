import { Opportunity, PipelineStage, ClientUnit, type IOpportunity } from '../models/index.js';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface OpportunityInput {
  companyId: string;
  ownerId: string;
  clientName: string;
  stageId: string;
}

export const opportunityService = {
  // Criar exige uma etapa válida do próprio funil (funil sem seed → pode estar vazio).
  async create(input: OpportunityInput): Promise<IOpportunity> {
    const stage = await PipelineStage.findOne({ _id: input.stageId, company: input.companyId, is_deleted: false });
    if (!stage) {
      throw Object.assign(new Error('Etapa do funil inválida'), { statusCode: 400 });
    }
    return Opportunity.create({
      company: input.companyId,
      clientName: input.clientName,
      owner: input.ownerId,
      stage: input.stageId,
      history: [{ type: 'created', at: new Date() }],
    });
  },

  async list(companyId: string): Promise<IOpportunity[]> {
    return Opportunity.find({ company: companyId, is_deleted: false }).sort({ updatedAt: -1 });
  },

  async get(id: string, companyId: string): Promise<IOpportunity | null> {
    return Opportunity.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  // Atualiza clientName e/ou move de etapa (registra a mudança no histórico).
  async update(id: string, companyId: string, data: { clientName?: string; stageId?: string }): Promise<IOpportunity | null> {
    const doc = await Opportunity.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!doc) return null;

    if (typeof data.clientName === 'string') doc.clientName = data.clientName;

    if (data.stageId && String(doc.stage) !== data.stageId) {
      const stage = await PipelineStage.findOne({ _id: data.stageId, company: companyId, is_deleted: false });
      if (!stage) {
        throw Object.assign(new Error('Etapa do funil inválida'), { statusCode: 400 });
      }
      doc.history.push({ type: 'stage', from: String(doc.stage), to: data.stageId, at: new Date() });
      doc.stage = stage._id as typeof doc.stage;
    }

    await doc.save();
    return doc;
  },

  // Soft delete da oportunidade + das suas unidades.
  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Opportunity.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    if (!res) return false;
    await ClientUnit.updateMany({ opportunity: id, company: companyId }, { $set: { is_deleted: true } });
    return true;
  },
};
