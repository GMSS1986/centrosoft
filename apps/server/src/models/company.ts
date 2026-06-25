import mongoose, { Schema, type Document } from 'mongoose';

export interface ICompany extends Document {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const companySchema = new Schema<ICompany>(
  {
    name: { type: String, required: true },
  },
  { timestamps: true },
);

export const Company = mongoose.model<ICompany>('Company', companySchema);
