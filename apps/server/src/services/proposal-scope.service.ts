import {
  ProposalScope,
  Opportunity,
  Routine,
  Multiplier,
  ClientUnit,
  ProposalTemplate,
  Company,
  type IProposalScope,
} from '../models/index.js';
import type { TemplateKind } from '@app/shared';
import { pricingConfigService } from './pricing-config.service.js';
import { computePricing } from './pricing.service.js';

// Service Layer: lógica de negócio; rotas só validam e chamam. Query escopada por company.
// Snapshot da proposta (decisão #10) — 'draft' recalcula; 'generate' congela e vira imutável.

const TEMPLATE_KINDS: TemplateKind[] = ['premissas', 'nao_escopo', 'cliente_padrao'];

interface CreateInput {
  companyId: string;
  opportunityId: string;
  name: string;
  routineIds?: string[];
  multiplierIds?: string[];
}

interface UpdateInput {
  name?: string;
  routineIds?: string[];
  multiplierIds?: string[];
}

// Resolve os ids de rotina em linhas-snapshot (código/nome/horas do catálogo no momento).
async function buildLines(companyId: string, routineIds: string[]) {
  if (routineIds.length === 0) return [];
  const routines = await Routine.find({ _id: { $in: routineIds }, company: companyId, is_deleted: false });
  return routines.map((r) => ({
    routine: r._id,
    code: r.code,
    name: r.name,
    scopeType: r.scopeType,
    hours: r.hours,
  }));
}

// Resolve os ids de multiplicador em snapshots (nome/fator congelados na proposta).
async function buildMultipliers(companyId: string, multiplierIds: string[]) {
  if (multiplierIds.length === 0) return [];
  const multipliers = await Multiplier.find({
    _id: { $in: multiplierIds },
    company: companyId,
    is_deleted: false,
  });
  return multipliers.map((m) => ({ multiplier: m._id, name: m.name, factor: m.factor }));
}

// Roda o motor sobre as linhas/multiplicadores do doc, com a config e nº de unidades vigentes.
// Grava totals/breakdown/pricingSnapshot (durante o rascunho o snapshot acompanha a config atual).
async function applyPricing(doc: IProposalScope, companyId: string): Promise<void> {
  const pricing = await pricingConfigService.get(companyId);
  const units = await ClientUnit.countDocuments({
    company: companyId,
    opportunity: doc.opportunity,
    is_deleted: false,
  });
  const effectiveUnits = Math.max(1, units);

  const { totals, breakdown } = computePricing({
    lines: doc.lines,
    units: effectiveUnits,
    pricing,
    multipliers: doc.appliedMultipliers,
  });

  doc.totals = totals;
  doc.breakdown = breakdown;
  doc.pricingSnapshot = {
    hourRateConsulting: pricing.hourRateConsulting,
    hourRateGP: pricing.hourRateGP,
    gpPercent: pricing.gpPercent,
    unitIncrementFirst: pricing.unitIncrementFirst,
    unitIncrementNext: pricing.unitIncrementNext,
    units: effectiveUnits,
  };
}

export const proposalScopeService = {
  // Criar exige uma oportunidade válida da empresa. Já nasce recalculada (draft, version 0).
  async create(input: CreateInput): Promise<IProposalScope> {
    const opp = await Opportunity.findOne({
      _id: input.opportunityId,
      company: input.companyId,
      is_deleted: false,
    });
    if (!opp) {
      throw Object.assign(new Error('Oportunidade inválida'), { statusCode: 400 });
    }

    const doc = new ProposalScope({
      company: input.companyId,
      opportunity: input.opportunityId,
      name: input.name,
      status: 'draft',
      version: 0,
      lines: await buildLines(input.companyId, input.routineIds ?? []),
      appliedMultipliers: await buildMultipliers(input.companyId, input.multiplierIds ?? []),
    });
    await applyPricing(doc, input.companyId);
    await doc.save();
    return doc;
  },

  // Lista as propostas de uma oportunidade (escopada por company).
  async list(companyId: string, opportunityId?: string): Promise<IProposalScope[]> {
    const query: Record<string, unknown> = { company: companyId, is_deleted: false };
    if (opportunityId) query.opportunity = opportunityId;
    return ProposalScope.find(query).sort({ updatedAt: -1 });
  },

  async get(id: string, companyId: string): Promise<IProposalScope | null> {
    return ProposalScope.findOne({ _id: id, company: companyId, is_deleted: false });
  },

  // Só rascunhos são editáveis; gerados são imutáveis. Rebuilda linhas/multiplicadores e recalcula.
  async update(id: string, companyId: string, data: UpdateInput): Promise<IProposalScope | null> {
    const doc = await ProposalScope.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!doc) return null;
    if (doc.status === 'generated') {
      throw Object.assign(new Error('Proposta gerada é imutável'), { statusCode: 409 });
    }

    if (typeof data.name === 'string') doc.name = data.name;
    if (data.routineIds) doc.lines = await buildLines(companyId, data.routineIds);
    if (data.multiplierIds) doc.appliedMultipliers = await buildMultipliers(companyId, data.multiplierIds);

    await applyPricing(doc, companyId);
    await doc.save();
    return doc;
  },

  // Recalcula sobre a config/unidades vigentes. Só em rascunho.
  async recalculate(id: string, companyId: string): Promise<IProposalScope | null> {
    const doc = await ProposalScope.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!doc) return null;
    if (doc.status === 'generated') {
      throw Object.assign(new Error('Proposta gerada é imutável'), { statusCode: 409 });
    }
    await applyPricing(doc, companyId);
    await doc.save();
    return doc;
  },

  // Gerar = congela preço + blocos contratuais (templates ativos de cada kind), incrementa a
  // versão e trava (status 'generated'). A partir daqui editar hora-base não altera este doc.
  async generate(id: string, companyId: string): Promise<IProposalScope | null> {
    const doc = await ProposalScope.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!doc) return null;
    if (doc.status === 'generated') {
      throw Object.assign(new Error('Proposta já foi gerada'), { statusCode: 409 });
    }

    await applyPricing(doc, companyId); // garante os totais congelados corretos

    // Congela o template ativo de cada kind (premissas/não-escopo/cliente-padrão).
    const templates = await ProposalTemplate.find({
      company: companyId,
      kind: { $in: TEMPLATE_KINDS },
      active: true,
      is_deleted: false,
    });
    doc.templatesSnapshot = templates.map((tpl) => ({
      kind: tpl.kind,
      version: tpl.version,
      title: tpl.title,
      body: tpl.body,
    }));

    doc.version += 1;
    doc.status = 'generated';
    await doc.save();
    return doc;
  },

  // Aviso multi-segmento (decisão #11): unidades de ramos distintos → avisa, NÃO bloqueia.
  async multiSegmentWarning(companyId: string, opportunityId: string): Promise<boolean> {
    const units = await ClientUnit.find({
      company: companyId,
      opportunity: opportunityId,
      is_deleted: false,
    }).select('segment');
    return new Set(units.map((u) => u.segment)).size > 1;
  },

  // Reúne o snapshot + nomes (empresa/cliente) para o cabeçalho do PDF (F5c).
  async getForPdf(
    id: string,
    companyId: string,
  ): Promise<{ scope: IProposalScope; companyName: string; clientName: string } | null> {
    const scope = await ProposalScope.findOne({ _id: id, company: companyId, is_deleted: false });
    if (!scope) return null;
    const [company, opp] = await Promise.all([
      Company.findById(companyId),
      Opportunity.findOne({ _id: scope.opportunity, company: companyId }),
    ]);
    return { scope, companyName: company?.name ?? '', clientName: opp?.clientName ?? '' };
  },

  async remove(id: string, companyId: string): Promise<boolean> {
    const res = await ProposalScope.findOneAndUpdate(
      { _id: id, company: companyId, is_deleted: false },
      { $set: { is_deleted: true } },
    );
    return !!res;
  },
};
