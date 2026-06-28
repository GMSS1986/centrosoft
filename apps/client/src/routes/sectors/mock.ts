// Dados de demonstração da tela-padrão "Setores" (sem backend — apenas para avaliação visual).
export interface Sector {
  id: string;
  name: string;
  acronym: string;
  businessUnit: string;
  email: string | null;
  order: number;
  active: boolean;
}

const UNIT = 'AGENCIA NACIONAL DE ASSISTENCIA TECNICA E EXTENSAO RURAL (ANATER)';

export const MOCK_SECTORS: Sector[] = [
  { id: '1', name: 'ADMINISTRAÇÃO', acronym: 'ADM', businessUnit: UNIT, email: null, order: 0, active: false },
  { id: '2', name: 'ASSESSORIA DE COMUNICAÇÃO', acronym: 'ASCOM', businessUnit: UNIT, email: null, order: 0, active: true },
  { id: '3', name: 'ASSESSORIA DE CONTROLE INTERNO', acronym: 'ACI', businessUnit: UNIT, email: null, order: 0, active: true },
  { id: '4', name: 'ASSESSORIA JURÍDICA', acronym: 'ASSJUR', businessUnit: UNIT, email: null, order: 0, active: true },
  { id: '5', name: 'ASSESSORIA TÉCNICA (DAF)', acronym: 'ASSDAF', businessUnit: UNIT, email: null, order: 0, active: false },
  { id: '6', name: 'ASSESSORIA TÉCNICA (DITEC)', acronym: 'ASSDITEC', businessUnit: UNIT, email: null, order: 0, active: false },
  { id: '7', name: 'ASSESSORIA TÉCNICA (DTT)', acronym: 'ASSDTT', businessUnit: UNIT, email: null, order: 0, active: false },
];

export const BUSINESS_UNITS = [{ value: 'anater', label: 'ANATER - AGENCIA NA...' }];
