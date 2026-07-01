import { PipelineStage, Opportunity, type IPipelineStage } from '../models/index.js';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface StageInput {
  companyId: string;
  name: string;
  isWon?: boolean;
  isLost?: boolean;
}

export const pipelineStageService = {
  // Nova etapa vai para o fim do funil (maior order + 1).
  async create(input: StageInput): Promise<IPipelineStage> {
    const last = await PipelineStage.findOne({ company: input.companyId, is_deleted: false }).sort({ order: -1 });
    return PipelineStage.create({
      company: input.companyId,
      name: input.name,
      order: (last?.order ?? -1) + 1,
      isWon: input.isWon ?? false,
      isLost: input.isLost ?? false,
    });
  },

  async list(companyId: string): Promise<IPipelineStage[]> {
    return PipelineStage.find({ company: companyId, is_deleted: false }).sort({ order: 1 });
  },

  async get(id: string, companyId: string): Promise<IPipelineStage | null> {
    return PipelineStage.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Record<string, unknown>): Promise<IPipelineStage | null> {
    const { company, _id, is_deleted, ...safe } = data;
    return PipelineStage.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: safe },
      { new: true },
    );
  },

  // Reordena o funil: aplica order = índice na lista de ids recebida.
  async reorder(companyId: string, ids: string[]): Promise<IPipelineStage[]> {
    await Promise.all(
      ids.map((id, index) =>
        PipelineStage.updateOne({ _id: id, company: companyId, is_deleted: false }, { $set: { order: index } }),
      ),
    );
    return this.list(companyId);
  },

  // Só remove etapa vazia — bloqueia se houver oportunidade nela (evita card órfão).
  async remove(id: string, companyId: string): Promise<boolean> {
    const inUse = await Opportunity.countDocuments({ company: companyId, stage: id, is_deleted: false });
    if (inUse > 0) {
      throw Object.assign(new Error('Etapa tem oportunidades — mova-as antes de excluir'), { statusCode: 409 });
    }
    const res = await PipelineStage.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
