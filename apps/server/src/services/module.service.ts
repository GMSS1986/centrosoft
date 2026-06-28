import { Module, type IModule } from '../models/index.js';
import { rethrowDuplicate } from '../utils/mongo-errors.js';

// Service Layer: toda a lógica vive aqui; rotas só validam e chamam. Query escopada por company.

interface CreateModuleInput {
  companyId: string;
  name: string;
  code: string;
  functionalArea?: string;
  prereqs?: string[];
}

export const moduleService = {
  async create(input: CreateModuleInput): Promise<IModule> {
    try {
      return await Module.create({
        company: input.companyId,
        name: input.name,
        code: input.code,
        functionalArea: input.functionalArea ?? '',
        prereqs: input.prereqs ?? [],
      });
    } catch (err) {
      rethrowDuplicate(err, 'Já existe um módulo com este código');
    }
  },

  async list(companyId: string): Promise<IModule[]> {
    return Module.find({ company: companyId, is_deleted: false }).sort({ name: 1 });
  },

  async get(id: string, companyId: string): Promise<IModule | null> {
    return Module.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Partial<IModule>): Promise<IModule | null> {
    // Campos protegidos nunca vêm do input.
    const { company, _id, is_deleted, ...safe } = data as Record<string, unknown>;
    try {
      return await Module.findOneAndUpdate(
        { _id: id, company: companyId, is_deleted: false },
        { $set: safe },
        { new: true },
      );
    } catch (err) {
      rethrowDuplicate(err, 'Já existe um módulo com este código');
    }
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Module.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
