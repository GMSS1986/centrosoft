import { Subarea, type ISubarea } from '../models/index.js';
import { rethrowDuplicate } from '../utils/mongo-errors.js';

// Service Layer: toda a lógica vive aqui; rotas só validam e chamam. Query escopada por company.

interface CreateSubareaInput {
  companyId: string;
  module: string;
  code: string;
  name: string;
  order?: number;
}

interface ListSubareasInput {
  companyId: string;
  moduleId?: string;
}

export const subareaService = {
  async create(input: CreateSubareaInput): Promise<ISubarea> {
    try {
      return await Subarea.create({
        company: input.companyId,
        module: input.module,
        code: input.code,
        name: input.name,
        order: input.order ?? 0,
      });
    } catch (err) {
      rethrowDuplicate(err, 'Já existe uma subárea com este código');
    }
  },

  async list(input: ListSubareasInput): Promise<ISubarea[]> {
    const query: Record<string, unknown> = { company: input.companyId, is_deleted: false };
    if (input.moduleId) query.module = input.moduleId;
    return Subarea.find(query).sort({ order: 1, name: 1 });
  },

  async get(id: string, companyId: string): Promise<ISubarea | null> {
    return Subarea.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Partial<ISubarea>): Promise<ISubarea | null> {
    // Campos protegidos nunca vêm do input.
    const { company, _id, is_deleted, ...safe } = data as Record<string, unknown>;
    try {
      return await Subarea.findOneAndUpdate(
        { _id: id, company: companyId, is_deleted: false },
        { $set: safe },
        { new: true },
      );
    } catch (err) {
      rethrowDuplicate(err, 'Já existe uma subárea com este código');
    }
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Subarea.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
