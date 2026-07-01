import { Modality, type IModality } from '../models/index.js';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface ModalityInput {
  companyId: string;
  name: string;
  description?: string;
  modules?: string[];
  targetProfile?: string;
}

export const modalityService = {
  async create(input: ModalityInput): Promise<IModality> {
    return Modality.create({
      company: input.companyId,
      name: input.name,
      description: input.description ?? '',
      modules: input.modules ?? [],
      targetProfile: input.targetProfile ?? '',
    });
  },

  async list(companyId: string): Promise<IModality[]> {
    return Modality.find({ company: companyId, is_deleted: false }).sort({ name: 1 });
  },

  async get(id: string, companyId: string): Promise<IModality | null> {
    return Modality.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Record<string, unknown>): Promise<IModality | null> {
    const { company, _id, is_deleted, ...safe } = data;
    return Modality.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: safe },
      { new: true },
    );
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Modality.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
