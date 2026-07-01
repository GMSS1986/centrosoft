import { ClientUnit, Opportunity, type IClientUnit } from '../models/index.js';
import type { Segment, TaxRegime } from '@app/shared';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.

interface ClientUnitInput {
  companyId: string;
  opportunityId: string;
  cnpj?: string;
  ie?: string;
  uf?: string;
  segment?: Segment;
  taxRegime?: TaxRegime;
}

export const clientUnitService = {
  // Criar exige uma oportunidade válida da empresa.
  async create(input: ClientUnitInput): Promise<IClientUnit> {
    const opp = await Opportunity.findOne({ _id: input.opportunityId, company: input.companyId, is_deleted: false });
    if (!opp) {
      throw Object.assign(new Error('Oportunidade inválida'), { statusCode: 400 });
    }
    return ClientUnit.create({
      company: input.companyId,
      opportunity: input.opportunityId,
      cnpj: input.cnpj ?? '',
      ie: input.ie ?? '',
      uf: input.uf ?? '',
      segment: input.segment ?? 'comercio',
      taxRegime: input.taxRegime ?? 'simples',
    });
  },

  // Lista as unidades de uma oportunidade (escopada por company).
  async list(companyId: string, opportunityId: string): Promise<IClientUnit[]> {
    return ClientUnit.find({ company: companyId, opportunity: opportunityId, is_deleted: false }).sort({ createdAt: 1 });
  },

  async get(id: string, companyId: string): Promise<IClientUnit | null> {
    return ClientUnit.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  async update(id: string, companyId: string, data: Record<string, unknown>): Promise<IClientUnit | null> {
    const { company, _id, is_deleted, opportunity, ...safe } = data;
    return ClientUnit.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: safe },
      { new: true },
    );
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await ClientUnit.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
