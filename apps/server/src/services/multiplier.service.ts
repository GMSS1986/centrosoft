import { Multiplier, type IMultiplier } from '../models/index.js';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface MultiplierInput {
  companyId: string;
  name: string;
  factor?: number;
  condition?: string;
  active?: boolean;
}

export const multiplierService = {
  async create(input: MultiplierInput): Promise<IMultiplier> {
    return Multiplier.create({
      company: input.companyId,
      name: input.name,
      factor: input.factor ?? 1,
      condition: input.condition ?? '',
      active: input.active ?? true,
    });
  },

  async list(companyId: string): Promise<IMultiplier[]> {
    return Multiplier.find({ company: companyId, is_deleted: false }).sort({ name: 1 });
  },

  async get(id: string, companyId: string): Promise<IMultiplier | null> {
    return Multiplier.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Record<string, unknown>): Promise<IMultiplier | null> {
    const { company, _id, is_deleted, ...safe } = data;
    return Multiplier.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: safe },
      { new: true },
    );
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Multiplier.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
