// Tipos compartilhados entre server e client.
// Mantenha aqui só contratos (DTOs, enums) que os dois lados precisam conhecer.

export type Role = 'admin' | 'member';

export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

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
