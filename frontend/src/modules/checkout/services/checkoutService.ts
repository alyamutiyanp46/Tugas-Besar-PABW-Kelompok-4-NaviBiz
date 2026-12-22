import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockDeliveryMethods } from '../../../shared/services/mockDb';
import type { DeliveryMethod } from '../../../shared/types/entities';

export const checkoutService = {
  async listDeliveryMethods(): Promise<DeliveryMethod[]> {
    if (!USE_MOCK) return apiRequest<DeliveryMethod[]>('/delivery-methods');
    await mockDelay(180);
    return clone(mockDeliveryMethods);
  },
};
