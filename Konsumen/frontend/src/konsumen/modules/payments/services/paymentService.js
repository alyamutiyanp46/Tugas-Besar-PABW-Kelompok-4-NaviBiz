import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockPaymentMethods } from '../../../shared/services/mockDb';
export const paymentService = {
    async listPaymentMethods() {
        if (!USE_MOCK)
            return apiRequest('/payment-methods');
        await mockDelay(180);
        return clone(mockPaymentMethods);
    },
};
