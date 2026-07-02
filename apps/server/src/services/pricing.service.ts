import type { ScopeTotals, BreakdownItem } from '@app/shared';

// Motor de preço determinístico do .xlsm (decisão #4). FUNÇÃO PURA, sem I/O — recebe os
// insumos já resolvidos e devolve totais + decomposição explicável. Testável isoladamente.

interface PricingInput {
  hourRateConsulting: number;
  hourRateGP: number;
  gpPercent: number; // fração (0.20 = 20%)
  unitIncrementFirst: number; // fração da 1ª unidade adicional (0.10)
  unitIncrementNext: number; // fração das demais (0.05)
}

interface ComputeInput {
  lines: { hours: number }[]; // rotinas selecionadas (padrão + extras marcados)
  units: number; // nº de unidades/CNPJ da oportunidade
  pricing: PricingInput;
  multipliers: { name: string; factor: number }[]; // camada opcional (decisão #4)
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

export function computePricing(input: ComputeInput): {
  totals: ScopeTotals;
  breakdown: BreakdownItem[];
} {
  const breakdown: BreakdownItem[] = [];

  // 1. Soma das horas das rotinas selecionadas.
  const baseHours = input.lines.reduce((sum, l) => sum + (l.hours || 0), 0);
  breakdown.push({
    label: 'Horas-base',
    origin: 'hours',
    detail: `${input.lines.length} rotinas`,
    value: round2(baseHours),
  });

  // 2. Incremento por unidade/CNPJ: 1ª adicional +unitIncrementFirst, demais +unitIncrementNext.
  const units = Math.max(1, input.units);
  const incFirst = units >= 2 ? input.pricing.unitIncrementFirst : 0;
  const incNext = Math.max(0, units - 2) * input.pricing.unitIncrementNext;
  const unitFactor = 1 + incFirst + incNext;
  const effectiveHours = baseHours * unitFactor;
  if (unitFactor !== 1) {
    breakdown.push({
      label: 'Incremento por unidade/CNPJ',
      origin: 'unit-increment',
      detail: `${units} unidades → ×${round2(unitFactor)}`,
      value: round2(effectiveHours - baseHours),
    });
  }

  // 3. Valor de consultoria.
  const consultingValue = effectiveHours * input.pricing.hourRateConsulting;
  breakdown.push({
    label: 'Consultoria',
    origin: 'consulting',
    detail: `${round2(effectiveHours)}h × R$ ${input.pricing.hourRateConsulting}`,
    value: round2(consultingValue),
  });

  // 4. GP: horas de GP (%) × taxa-hora de GP.
  const gpHours = effectiveHours * input.pricing.gpPercent;
  const gpValue = gpHours * input.pricing.hourRateGP;
  breakdown.push({
    label: 'GP',
    origin: 'gp',
    detail: `${round2(gpHours)}h × R$ ${input.pricing.hourRateGP}`,
    value: round2(gpValue),
  });

  // 5. Multiplicadores opcionais aplicados sobre o subtotal (cada um explicável).
  let subtotal = consultingValue + gpValue;
  let multipliersValue = 0;
  for (const m of input.multipliers) {
    const delta = subtotal * (m.factor - 1);
    multipliersValue += delta;
    subtotal += delta;
    breakdown.push({
      label: m.name,
      origin: 'multiplier',
      detail: `×${m.factor}`,
      value: round2(delta),
    });
  }

  // 6. Totais (decomposição já montada acima).
  const totals: ScopeTotals = {
    baseHours: round2(baseHours),
    effectiveHours: round2(effectiveHours),
    consultingValue: round2(consultingValue),
    gpHours: round2(gpHours),
    gpValue: round2(gpValue),
    multipliersValue: round2(multipliersValue),
    value: round2(subtotal),
  };

  return { totals, breakdown };
}
