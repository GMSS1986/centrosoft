// Tipos compartilhados entre server e client.
// Mantenha aqui só contratos (DTOs, enums) que os dois lados precisam conhecer.

export type Role = 'admin' | 'member';

export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

// F1 — Catálogo (base de conhecimento)
export type Complexity = 'low' | 'medium' | 'high';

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

// F1 — Catálogo (base de conhecimento): Módulo → Subárea → Rotina

export interface ModuleDTO {
  _id: string;
  company: string;
  name: string;
  code: string;
  functionalArea: string;
  prereqs: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SubareaDTO {
  _id: string;
  company: string;
  module: string;
  code: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoutineDTO {
  _id: string;
  company: string;
  subarea: string;
  code: string;
  name: string;
  paramHours: number;
  trainHours: number;
  complexity: Complexity;
  implNotes: string;
  realHoursAccum: number;
  createdAt: string;
  updatedAt: string;
}
