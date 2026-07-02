import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type {
  ProposalScopeStatus,
  ScopeType,
  TemplateKind,
  BreakdownItem,
} from '@app/shared';

// ProposalScope — snapshot da proposta (decisão #10). Enquanto 'draft', recalcula sobre a
// PricingConfig/ClientUnit vigentes da oportunidade; ao 'generate' congela preço, escopo e
// blocos contratuais. Editar hora-base depois NÃO altera propostas já geradas.

interface IScopeLine {
  routine: Types.ObjectId; // ref Routine (origem do snapshot)
  code: string;
  name: string;
  scopeType: ScopeType;
  hours: number;
}

interface IAppliedMultiplier {
  multiplier: Types.ObjectId; // ref Multiplier
  name: string;
  factor: number;
}

interface IPricingSnapshot {
  hourRateConsulting: number;
  hourRateGP: number;
  gpPercent: number;
  unitIncrementFirst: number;
  unitIncrementNext: number;
  units: number;
}

interface ITemplateSnapshot {
  kind: TemplateKind;
  version: number;
  title: string;
  body: string;
}

interface IScopeTotals {
  baseHours: number;
  effectiveHours: number;
  consultingValue: number;
  gpHours: number;
  gpValue: number;
  multipliersValue: number;
  value: number;
}

export interface IProposalScope extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  opportunity: Types.ObjectId; // ref Opportunity
  name: string;
  status: ProposalScopeStatus;
  version: number;
  lines: IScopeLine[];
  appliedMultipliers: IAppliedMultiplier[];
  pricingSnapshot: IPricingSnapshot;
  templatesSnapshot: ITemplateSnapshot[];
  totals: IScopeTotals;
  breakdown: BreakdownItem[];
  is_deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const scopeLineSchema = new Schema<IScopeLine>(
  {
    routine: { type: Schema.Types.ObjectId, ref: 'Routine', required: true },
    code: { type: String, default: '' },
    name: { type: String, default: '' },
    scopeType: { type: String, enum: ['standard', 'extra'], default: 'standard' },
    hours: { type: Number, default: 0 },
  },
  { _id: false },
);

const appliedMultiplierSchema = new Schema<IAppliedMultiplier>(
  {
    multiplier: { type: Schema.Types.ObjectId, ref: 'Multiplier', required: true },
    name: { type: String, default: '' },
    factor: { type: Number, default: 1 },
  },
  { _id: false },
);

const pricingSnapshotSchema = new Schema<IPricingSnapshot>(
  {
    hourRateConsulting: { type: Number, default: 0 },
    hourRateGP: { type: Number, default: 0 },
    gpPercent: { type: Number, default: 0 },
    unitIncrementFirst: { type: Number, default: 0 },
    unitIncrementNext: { type: Number, default: 0 },
    units: { type: Number, default: 1 },
  },
  { _id: false },
);

const templateSnapshotSchema = new Schema<ITemplateSnapshot>(
  {
    kind: { type: String, enum: ['premissas', 'nao_escopo', 'cliente_padrao'], required: true },
    version: { type: Number, default: 1 },
    title: { type: String, default: '' },
    body: { type: String, default: '' },
  },
  { _id: false },
);

const breakdownItemSchema = new Schema<BreakdownItem>(
  {
    label: { type: String, default: '' },
    origin: {
      type: String,
      enum: ['hours', 'unit-increment', 'consulting', 'gp', 'multiplier'],
      required: true,
    },
    detail: { type: String, default: '' },
    value: { type: Number, default: 0 },
  },
  { _id: false },
);

const totalsSchema = new Schema<IScopeTotals>(
  {
    baseHours: { type: Number, default: 0 },
    effectiveHours: { type: Number, default: 0 },
    consultingValue: { type: Number, default: 0 },
    gpHours: { type: Number, default: 0 },
    gpValue: { type: Number, default: 0 },
    multipliersValue: { type: Number, default: 0 },
    value: { type: Number, default: 0 },
  },
  { _id: false },
);

const proposalScopeSchema = new Schema<IProposalScope>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    opportunity: { type: Schema.Types.ObjectId, ref: 'Opportunity', required: true, index: true },
    name: { type: String, required: true },
    status: { type: String, enum: ['draft', 'generated'], default: 'draft' },
    version: { type: Number, default: 0 },
    lines: { type: [scopeLineSchema], default: [] },
    appliedMultipliers: { type: [appliedMultiplierSchema], default: [] },
    pricingSnapshot: { type: pricingSnapshotSchema, default: () => ({}) },
    templatesSnapshot: { type: [templateSnapshotSchema], default: [] },
    totals: { type: totalsSchema, default: () => ({}) },
    breakdown: { type: [breakdownItemSchema], default: [] },
    is_deleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ProposalScope = mongoose.model<IProposalScope>('ProposalScope', proposalScopeSchema);
