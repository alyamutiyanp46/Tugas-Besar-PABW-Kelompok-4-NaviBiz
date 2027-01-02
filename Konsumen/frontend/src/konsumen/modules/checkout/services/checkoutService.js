import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockDeliveryMethods } from '../../../shared/services/mockDb';
export const checkoutService = {
    async listDeliveryMethods() {
        if (!USE_MOCK)
            return apiRequest('/delivery-methods');
        await mockDelay(180);
        return clone(mockDeliveryMethods);
    },
};
