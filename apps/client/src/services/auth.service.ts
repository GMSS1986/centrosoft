import { api } from './api';
import type { LoginResponse, UserDTO } from '@app/shared';

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/auth/login', { email, password });
    return data;
  },
  async register(input: { name: string; email: string; password: string; companyName: string }): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>('/auth/register', input);
    return data;
  },
  async me(): Promise<UserDTO> {
    const { data } = await api.get<UserDTO>('/auth/me');
    return data;
  },
};
