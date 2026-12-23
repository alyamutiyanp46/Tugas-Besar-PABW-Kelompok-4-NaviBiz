import { ApiError, USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState } from '../../../shared/services/mockDb';
import type { Address, AddressInput } from '../../../shared/types/entities';

export const addressService = {
  async listAddresses(): Promise<Address[]> {
    if (!USE_MOCK) return apiRequest<Address[]>('/addresses');
    await mockDelay(280);
    return clone(mockState.addresses);
  },

  async saveAddress(input: AddressInput, id?: string): Promise<Address> {
    if (!USE_MOCK) {
      return id
        ? apiRequest<Address>(`/addresses/${id}`, { method: 'PATCH', body: input })
        : apiRequest<Address>('/addresses', { method: 'POST', body: input });
    }
    await mockDelay(360);
    if (id) {
      const idx = mockState.addresses.findIndex((a) => a.id === id);
      if (idx < 0) throw new ApiError('Alamat tidak ditemukan.', 404);
      const updated: Address = { ...mockState.addresses[idx], ...input, id };
      mockState.addresses[idx] = updated;
      if (updated.isPrimary) mockState.addresses = mockState.addresses.map((a) => ({ ...a, isPrimary: a.id === id }));
      return clone(mockState.addresses.find((a) => a.id === id)!);
    }
    const created: Address = {
      ...input,
      id: `addr_${Date.now()}`,
      isPrimary: input.isPrimary ?? mockState.addresses.length === 0,
    };
    if (created.isPrimary) mockState.addresses = mockState.addresses.map((a) => ({ ...a, isPrimary: false }));
    mockState.addresses = [...mockState.addresses, created];
    return clone(created);
  },

  async deleteAddress(id: string): Promise<void> {
    if (!USE_MOCK) {
      await apiRequest<void>(`/addresses/${id}`, { method: 'DELETE' });
      return;
    }
    await mockDelay(260);
    mockState.addresses = mockState.addresses.filter((a) => a.id !== id);
    if (mockState.addresses.length > 0 && !mockState.addresses.some((a) => a.isPrimary)) {
      mockState.addresses[0] = { ...mockState.addresses[0], isPrimary: true };
    }
  },

  async setPrimaryAddress(id: string): Promise<void> {
    if (!USE_MOCK) {
      await apiRequest<void>(`/addresses/${id}/primary`, { method: 'PATCH' });
      return;
    }
    await mockDelay(200);
    mockState.addresses = mockState.addresses.map((a) => ({ ...a, isPrimary: a.id === id }));
  },
};
