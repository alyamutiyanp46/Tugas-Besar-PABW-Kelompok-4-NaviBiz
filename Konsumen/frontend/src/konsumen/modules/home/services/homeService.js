import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockCategories } from '../../../shared/services/mockDb';
export const homeService = {
    async getCategories() {
        if (!USE_MOCK)
            return apiRequest('/categories');
        await mockDelay(180);
        return clone(mockCategories);
    },
};
