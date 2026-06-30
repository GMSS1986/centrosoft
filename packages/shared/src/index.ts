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
