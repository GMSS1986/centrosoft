import { api } from './api';
import type { ClientUnitDTO, Segment, TaxRegime } from '@app/shared';

export interface ClientUnitInput {
  opportunityId: string;
  cnpj?: string;
  ie?: string;
  uf?: string;
  segment?: Segment;
  taxRegime?: TaxRegime;
}

export const clientUnitApi = {
  async list(opportunityId: string): Promise<ClientUnitDTO[]> {
    const { data } = await api.get<ClientUnitDTO[]>('/client-units', { params: { opportunityId } });
    return data;
  },
  async create(input: ClientUnitInput): Promise<ClientUnitDTO> {
    const { data } = await api.post<ClientUnitDTO>('/client-units', input);
    return data;
  },
  async update(id: string, input: Partial<Omit<ClientUnitInput, 'opportunityId'>>): Promise<ClientUnitDTO> {
    const { data } = await api.patch<ClientUnitDTO>(`/client-units/${id}`, input);
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/client-units/${id}`);
  },
};
