import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { TaskStatus, TaskPriority } from '@app/shared';

export interface ITask extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  is_deleted: boolean; // soft delete (padrão do projeto)
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['todo', 'doing', 'done'], default: 'todo' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Task = mongoose.model<ITask>('Task', taskSchema);
