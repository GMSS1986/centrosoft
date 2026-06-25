import { Task, type ITask } from '../models/index.js';
import type { TaskStatus, TaskPriority } from '@app/shared';

// Service Layer: TODA a lógica de negócio vive aqui. Rotas (e futuras MCP tools /
// workers) só validam input e chamam estes métodos. Toda query é escopada por company.

interface CreateTaskInput {
  companyId: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}

interface ListTasksInput {
  companyId: string;
  status?: TaskStatus;
}

export const taskService = {
  async create(input: CreateTaskInput): Promise<ITask> {
    return Task.create({
      company: input.companyId,
      title: input.title,
      description: input.description ?? '',
      status: input.status ?? 'todo',
      priority: input.priority ?? 'medium',
    });
  },

  async list(input: ListTasksInput): Promise<ITask[]> {
    const query: Record<string, unknown> = { company: input.companyId, is_deleted: false };
    if (input.status) query.status = input.status;
    return Task.find(query).sort({ updatedAt: -1 });
  },

  async get(id: string, companyId: string): Promise<ITask | null> {
    return Task.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Partial<ITask>): Promise<ITask | null> {
    // Campos protegidos nunca vêm do input.
    const { company, _id, is_deleted, ...safe } = data as Record<string, unknown>;
    return Task.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: safe },
      { new: true },
    );
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await Task.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
