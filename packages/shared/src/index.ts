// Tipos compartilhados entre server e client.
// Mantenha aqui só contratos (DTOs, enums) que os dois lados precisam conhecer.

export type Role = 'admin' | 'member';

export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

// F1 — Catálogo (base de conhecimento)
export type Complexity = 'low' | 'medium' | 'high';
export type ScopeType = 'standard' | 'extra'; // padrão (na base) vs extra (adicional)
export type ImplStage =
  | 'levantamento'
  | 'parametrizacao'
  | 'treinamento'
  | 'homologacao'
  | 'limpeza'
  | 'golive';
export type WorkLocation = 'onsite' | 'remote' | 'both'; // onsite = Cliente · remote = Online · both = qualquer formato

export interface AuthUser {
  userId: string;
  companyId: string;
  role: Role;
}

export interface UserDTO {
  _id: string;
  name: string;
  email: string;
  role: Role;
  company: string;
}

export interface CompanyDTO {
  _id: string;
  name: string;
}

export interface TaskDTO {
  _id: string;
  company: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  token: string;
  user: UserDTO;
}

// F1 — Catálogo (base de conhecimento): Módulo → Rotina (dois níveis, espelha o escopo CIGAM)

export interface ModuleDTO {
  _id: string;
  company: string;
  name: string;
  code: string;
  functionalArea: string; // Tipo/Grupo do módulo (Fiscal\Contábil, Adm, PCP, RH...)
  prereqs: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RoutineDTO {
  _id: string;
  company: string;
  module: string;
  code: string;
  name: string;
  scopeType: ScopeType;
  hours: number; // editável conforme a experiência real
  stage: ImplStage;
  location: WorkLocation;
  requiresUser: boolean;
  clientResponsible: boolean; // execução é responsabilidade do cliente (para filtrar atividades do cliente)
  complexity: Complexity;
  implNotes: string;
  realHoursAccum: number;
  createdAt: string;
  updatedAt: string;
}

// F3 — Base de conhecimento (questionário): Modalidade · Pergunta · Questionário versionado
export type QuestionType = 'closed' | 'consultative'; // fechada (não chama LLM) vs consultiva
export type QuestionnaireStatus = 'draft' | 'published'; // rascunho editável vs snapshot imutável

export interface ModalityDTO {
  _id: string;
  company: string;
  name: string;
  description: string;
  modules: string[]; // refs de Module
  targetProfile: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionDTO {
  _id: string;
  company: string;
  text: string;
  type: QuestionType;
  applicabilityTags: string[];
  suggestedRoutine: string | null; // ref de Routine (liga pergunta → escopo)
  weight: number;
  createdAt: string;
  updatedAt: string;
}

// Snapshot de pergunta congelado quando o questionário é publicado (imutável).
export interface QuestionnaireQuestionSnapshot {
  question: string; // ref da Question original
  text: string;
  type: QuestionType;
  weight: number;
  applicabilityTags: string[];
  suggestedRoutine: string | null;
}

export interface QuestionnaireDTO {
  _id: string;
  company: string;
  name: string;
  version: number; // 0 = rascunho; 1,2,3… = versões publicadas
  status: QuestionnaireStatus;
  questions: string[]; // refs de Question (edição no rascunho)
  questionsSnapshot: QuestionnaireQuestionSnapshot[]; // congelado no publish
  profileFilter: string;
  conditionalLogic: unknown; // JSON livre para ramificação da entrevista (F6)
  createdAt: string;
  updatedAt: string;
}

// F4 — Contexto comercial: Template de proposta · Config de preço · Multiplicador
export type TemplateKind = 'premissas' | 'nao_escopo' | 'cliente_padrao';
export type TaxRegime = 'simples' | 'presumido' | 'real'; // regime tributário (filtro de escopo em F5)
export type Segment = 'industria' | 'comercio' | 'distribuidora' | 'servicos'; // segmento (filtro de escopo em F5)

export interface ProposalTemplateDTO {
  _id: string;
  company: string;
  kind: TemplateKind;
  title: string;
  body: string;
  version: number; // incrementa a cada save do rascunho
  active: boolean; // vigente do seu kind (consumido na proposta em F5)
  final: boolean; // travado/imutável — muda-se criando um novo template
  createdAt: string;
  updatedAt: string;
}

export interface PricingConfigDTO {
  _id: string;
  company: string;
  hourRateConsulting: number; // R$/hora de consultoria
  hourRateGP: number; // R$/hora de GP
  gpPercent: number; // % de GP sobre as horas (0.20 = 20%)
  unitIncrementFirst: number; // incremento da 1ª unidade/CNPJ adicional (0.10)
  unitIncrementNext: number; // incremento das demais unidades/CNPJ (0.05)
  createdAt: string;
  updatedAt: string;
}

export interface MultiplierDTO {
  _id: string;
  company: string;
  name: string;
  factor: number; // fator (1.15 = +15%)
  condition: string; // quando se aplica (texto livre nesta fase)
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// F5a — CRM: Funil dinâmico · Oportunidade · Unidade/CNPJ do cliente
export interface PipelineStageDTO {
  _id: string;
  company: string;
  name: string;
  order: number; // posição da coluna no Kanban
  isWon: boolean; // etapa terminal de ganho
  isLost: boolean; // etapa terminal de perda
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityHistoryEntry {
  type: string; // 'created' | 'stage' | ...
  from?: string;
  to?: string;
  at: string;
}

export interface OpportunityDTO {
  _id: string;
  company: string;
  clientName: string;
  owner: string; // ref User
  stage: string; // ref PipelineStage
  history: OpportunityHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ClientUnitDTO {
  _id: string;
  company: string;
  opportunity: string; // ref Opportunity
  cnpj: string;
  ie: string;
  uf: string;
  segment: Segment;
  taxRegime: TaxRegime;
  createdAt: string;
  updatedAt: string;
}
