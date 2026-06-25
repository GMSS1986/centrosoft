import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { Role } from '@app/shared';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  company: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select:false — nunca volta em find() por padrão; só quando pedido explicitamente.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'member'], default: 'admin' },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>('User', userSchema);
