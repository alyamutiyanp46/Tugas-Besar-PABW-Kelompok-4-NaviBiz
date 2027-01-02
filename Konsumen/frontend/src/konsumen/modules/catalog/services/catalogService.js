import { ApiError, USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockProducts, mockReviews, mockState, mockUmkms, paginate, withFavorite, } from '../../../shared/services/mockDb';
export const catalogService = {
    async listUmkm(params = {}) {
        if (!USE_MOCK) {
            const qs = new URLSearchParams();
            if (params.search)
                qs.set('search', params.search);
            if (params.category)
                qs.set('category', params.category);
            if (params.radiusKm)
                qs.set('radiusKm', String(params.radiusKm));
            if (params.openNow)
                qs.set('openNow', 'true');
            if (params.sort)
                qs.set('sort', params.sort);
            qs.set('page', String(params.page ?? 1));
            qs.set('pageSize', String(params.pageSize ?? 10));
            return apiRequest(`/umkm?${qs.toString()}`);
        }
        await mockDelay(360);
        let items = mockUmkms.map(withFavorite);
        if (params.search?.trim()) {
            const needle = params.search.trim().toLowerCase();
            items = items.filter((u) => u.name.toLowerCase().includes(needle) ||
                u.category.toLowerCase().includes(needle) ||
                u.tags.some((t) => t.toLowerCase().includes(needle)));
        }
        if (params.category && params.category !== 'Semua') {
            items = items.filter((u) => u.category.toLowerCase() === params.category.toLowerCase());
        }
        if (params.radiusKm)
            items = items.filter((u) => u.distanceKm <= params.radiusKm);
        if (params.openNow)
            items = items.filter((u) => u.openNow);
        if (params.sort === 'rating')
            items = [...items].sort((a, b) => b.rating - a.rating);
        else if (params.sort === 'populer')
            items = [...items].sort((a, b) => b.reviewCount - a.reviewCount);
        else
            items = [...items].sort((a, b) => a.distanceKm - b.distanceKm);
        return paginate(items, params.page, params.pageSize);
    },
    async getUmkm(id) {
        if (!USE_MOCK)
            return apiRequest(`/umkm/${id}`);
        await mockDelay(360);
        const found = mockUmkms.find((u) => u.id === id);
        if (!found)
            throw new ApiError('UMKM tidak ditemukan.', 404);
        return clone(withFavorite(found));
    },
    async listProducts(umkmId, params = {}) {
        if (!USE_MOCK) {
            const qs = new URLSearchParams();
            if (params.search)
                qs.set('search', params.search);
            qs.set('page', String(params.page ?? 1));
            qs.set('pageSize', String(params.pageSize ?? 10));
            return apiRequest(`/umkm/${umkmId}/products?${qs.toString()}`);
        }
        await mockDelay(360);
        let items = mockProducts.filter((p) => p.umkmId === umkmId);
        if (params.search?.trim()) {
            const needle = params.search.trim().toLowerCase();
            items = items.filter((p) => p.name.toLowerCase().includes(needle));
        }
        return paginate(clone(items), params.page, params.pageSize ?? 20);
    },
    async getProduct(umkmId, productId) {
        if (!USE_MOCK)
            return apiRequest(`/umkm/${umkmId}/products/${productId}`);
        await mockDelay(360);
        const found = mockProducts.find((p) => p.id === productId && p.umkmId === umkmId);
        if (!found)
            throw new ApiError('Produk tidak ditemukan.', 404);
        return clone(found);
    },
    async listUmkmReviews(umkmId) {
        if (!USE_MOCK)
            return apiRequest(`/umkm/${umkmId}/reviews`);
        await mockDelay(320);
        return clone(mockReviews);
    },
    async createReview(umkmId, input) {
        if (!USE_MOCK) {
            return apiRequest(`/umkm/${umkmId}/reviews`, { method: 'POST', body: input });
        }
        await mockDelay(360);
        const review = {
            id: `rev_${Date.now()}`,
            authorName: mockState.currentUser?.name ?? 'Kamu',
            authorColor: '#bfdbfe',
            rating: input.rating,
            timeAgo: 'Baru saja',
            body: input.body,
        };
        mockReviews.push(review);
        return clone(review);
    },
    async createUmkmReview(umkmId, input) {
        if (!USE_MOCK) {
            return apiRequest(`/umkm/${umkmId}/ulasan`, { method: 'POST', body: input });
        }
        await mockDelay(360);
        const review = {
            id: `rev_${Date.now()}`,
            umkmId,
            userId: mockState.currentUser?.id ?? null,
            authorName: mockState.currentUser?.name ?? 'Kamu',
            authorColor: '#bfdbfe',
            rating: input.rating,
            timeAgo: 'Baru saja',
            body: input.body,
        };
        mockReviews.unshift(review);
        return clone(review);
    },
    async updateUmkmReview(reviewId, input) {
        if (!USE_MOCK) {
            return apiRequest(`/ulasan/${reviewId}`, { method: 'PATCH', body: input });
        }
        await mockDelay(320);
        const review = mockReviews.find((item) => item.id === reviewId);
        if (!review)
            throw new ApiError('Ulasan tidak ditemukan.', 404);
        review.rating = input.rating;
        review.body = input.body;
        review.timeAgo = 'Baru saja';
        return clone(review);
    },
    async deleteUmkmReview(reviewId) {
        if (!USE_MOCK) {
            return apiRequest(`/ulasan/${reviewId}`, { method: 'DELETE' });
        }
        await mockDelay(300);
        const index = mockReviews.findIndex((item) => item.id === reviewId);
        if (index >= 0)
            mockReviews.splice(index, 1);
        return { id: reviewId, deleted: true };
    },
};
