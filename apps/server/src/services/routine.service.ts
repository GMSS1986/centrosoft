import { Routine, type IRoutine } from '../models/index.js';
import { rethrowDuplicate } from '../utils/mongo-errors.js';
import type { Complexity, ScopeType, ImplStage, WorkLocation } from '@app/shared';

// Service Layer: toda a lógica vive aqui; rotas só validam e chamam. Query escopada por company.

interface CreateRoutineInput {
  companyId: string;
  module: string;
  code: string;
  name: string;
  scopeType?: ScopeType;
  hours?: number;
  stage?: ImplStage;
  location?: WorkLocation;
  requiresUser?: boolean;
  clientResponsible?: boolean;
  complexity?: Complexity;
  implNotes?: string;
}

interface ListRoutinesInput {
  companyId: string;
  moduleId?: string;
}

export const routineService = {
  async create(input: CreateRoutineInput): Promise<IRoutine> {
    try {
      return await Routine.create({
        company: input.companyId,
        module: input.module,
        code: input.code,
        name: input.name,
        scopeType: input.scopeType ?? 'standard',
        hours: input.hours ?? 0,
        stage: input.stage ?? 'parametrizacao',
        location: input.location ?? 'remote',
        requiresUser: input.requiresUser ?? false,
        clientResponsible: input.clientResponsible ?? false,
        complexity: input.complexity ?? 'medium',
        implNotes: input.implNotes ?? '',
      });
    } catch (err) {
      rethrowDuplicate(err, 'Já existe uma rotina com este código');
    }
  },

  async list(input: ListRoutinesInput): Promise<IRoutine[]> {
    const query: Record<string, unknown> = { company: input.companyId, is_deleted: false };
    if (input.moduleId) query.module = input.moduleId;
    return Routine.find(query).sort({ name: 1 });
  },

  async get(id: string, companyId: string): Promise<IRoutine | null> {
    return Routine.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Partial<IRoutine>): Promise<IRoutine | null> {
    // Campos protegidos nunca vêm do input (realHoursAccum só muda via fluxo do flywheel).
    const { company, _id, is_deleted, realHoursAccum, module, ...safe } = data as Record<string, unknown>;
    try {
      return await Routine.findOneAndUpdate(
        { _id: id, company: companyId, is_deleted: false },
        { $set: safe },
        { new: true },
      );
    } catch (err) {
      rethrowDuplicate(err, 'Já existe uma rotina com este código');
    }
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Routine.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
