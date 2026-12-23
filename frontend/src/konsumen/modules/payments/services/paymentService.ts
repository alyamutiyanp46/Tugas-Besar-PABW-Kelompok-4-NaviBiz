import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockPaymentMethods } from '../../../shared/services/mockDb';
import type { PaymentMethod } from '../../../shared/types/entities';

export const paymentService = {
  async listPaymentMethods(): Promise<PaymentMethod[]> {
    if (!USE_MOCK) return apiRequest<PaymentMethod[]>('/payment-methods');
    await mockDelay(180);
    return clone(mockPaymentMethods);
  },
};
