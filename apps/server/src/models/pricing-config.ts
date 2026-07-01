import mongoose, { Schema, type Document, type Types } from 'mongoose';

// Config de preço — singleton por empresa (1 doc). Motor determinístico do .xlsm:
// Σ horas × taxa-hora consultoria + GP(%) + incremento por CNPJ. Semeado com os
// valores reais do Excel; editável na tela de parâmetros.
export interface IPricingConfig extends Document {
  company: Types.ObjectId; // multi-tenancy: toda query é escopada por company
  hourRateConsulting: number; // R$/hora de consultoria
  hourRateGP: number; // R$/hora de GP (gerência de projeto)
  gpPercent: number; // % de GP sobre as horas (ex.: 0.20 = 20%)
  unitIncrementFirst: number; // incremento da 1ª unidade/CNPJ adicional (ex.: 0.10)
  unitIncrementNext: number; // incremento das demais unidades/CNPJ (ex.: 0.05)
  createdAt: Date;
  updatedAt: Date;
}

// Defaults = valores reais do .xlsm (aba "Dados para Proposta").
export const PRICING_DEFAULTS = {
  hourRateConsulting: 199.2,
  hourRateGP: 199.2,
  gpPercent: 0.2,
  unitIncrementFirst: 0.1,
  unitIncrementNext: 0.05,
};

const pricingConfigSchema = new Schema<IPricingConfig>(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, unique: true, index: true },
    hourRateConsulting: { type: Number, default: PRICING_DEFAULTS.hourRateConsulting },
    hourRateGP: { type: Number, default: PRICING_DEFAULTS.hourRateGP },
    gpPercent: { type: Number, default: PRICING_DEFAULTS.gpPercent },
    unitIncrementFirst: { type: Number, default: PRICING_DEFAULTS.unitIncrementFirst },
    unitIncrementNext: { type: Number, default: PRICING_DEFAULTS.unitIncrementNext },
  },
  { timestamps: true },
);

export const PricingConfig = mongoose.model<IPricingConfig>('PricingConfig', pricingConfigSchema);
