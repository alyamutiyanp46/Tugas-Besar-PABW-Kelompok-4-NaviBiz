import { ApiError, USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState, paginate } from '../../../shared/services/mockDb';
export const orderService = {
    async listOrders(params = {}) {
        if (!USE_MOCK) {
            const qs = new URLSearchParams();
            if (params.status)
                qs.set('status', params.status);
            qs.set('page', String(params.page ?? 1));
            qs.set('pageSize', String(params.pageSize ?? 10));
            return apiRequest(`/orders?${qs.toString()}`);
        }
        await mockDelay(380);
        let items = mockState.orders;
        if (params.status === 'aktif')
            items = items.filter((o) => o.status === 'diproses' || o.status === 'dikirim');
        else if (params.status === 'selesai')
            items = items.filter((o) => o.status === 'selesai');
        else if (params.status === 'dibatalkan')
            items = items.filter((o) => o.status === 'dibatalkan');
        return paginate(clone(items), params.page, params.pageSize);
    },
    async getOrder(id) {
        if (!USE_MOCK)
            return apiRequest(`/orders/${id}`);
        await mockDelay(360);
        const found = mockState.orders.find((o) => o.id === id);
        if (!found)
            throw new ApiError('Pesanan tidak ditemukan.', 404);
        return clone(found);
    },
    async createOrder(input) {
        if (!USE_MOCK)
            return apiRequest('/orders', { method: 'POST', body: input });
        await mockDelay(600);
        if (input.items.length === 0)
            throw new ApiError('Keranjang masih kosong.', 422);
        const address = input.addressId ? mockState.addresses.find((a) => a.id === input.addressId) : undefined;
        if (input.deliveryMethod === 'delivery' && !address) {
            throw new ApiError('Pilih alamat pengiriman terlebih dahulu.', 422, { addressId: 'Alamat wajib dipilih' });
        }
        const subtotal = input.items.reduce((sum, item) => sum + (item.basePrice + item.selectedOptions.reduce((d, o) => d + o.priceDelta, 0)) * item.quantity, 0);
        const shipping = input.deliveryMethod === 'delivery' ? 10000 : 0;
        const discount = subtotal >= 20000 ? 5000 : 0;
        const codeNumber = 9900 + mockState.orders.length + 1;
        const order = {
            id: `ord_${Date.now()}`,
            code: `#NB-${codeNumber}`,
            status: 'diproses',
            statusLabel: 'DIPROSES',
            items: input.items.map((item) => ({
                productId: item.productId,
                name: item.name,
                umkmName: item.umkmName,
                quantity: item.quantity,
                unitPrice: item.basePrice + item.selectedOptions.reduce((d, o) => d + o.priceDelta, 0),
                notes: item.notes,
                imageIcon: item.imageIcon,
            })),
            subtotal,
            shipping,
            discount,
            total: subtotal + shipping - discount,
            paymentMethod: input.paymentMethod,
            deliveryMethod: input.deliveryMethod,
            address,
            createdAt: new Date().toISOString(),
            etaText: input.deliveryMethod === 'delivery' ? '15 - 20 Menit lagi' : 'Siap diambil 10 Menit lagi',
            timeline: [
                { title: 'Pesanan dikonfirmasi', description: 'Pesanan sudah dikonfirmasi oleh sistem', state: 'done' },
                { title: 'Sedang disiapkan oleh UMKM', description: 'Penjual sedang menyiapkan pesananmu', state: 'active' },
                { title: 'Dalam pengiriman', description: 'Kurir sedang menuju lokasimu', state: 'upcoming' },
                { title: 'Tiba di tujuan', description: 'Estimasi 15 - 20 menit', state: 'upcoming' },
            ],
        };
        mockState.orders = [order, ...mockState.orders];
        return clone(order);
    },
    async cancelOrder(id) {
        if (!USE_MOCK)
            return apiRequest(`/orders/${id}/cancel`, { method: 'POST' });
        await mockDelay(420);
        const idx = mockState.orders.findIndex((o) => o.id === id);
        if (idx < 0)
            throw new ApiError('Pesanan tidak ditemukan.', 404);
        if (mockState.orders[idx].status !== 'diproses') {
            throw new ApiError('Pesanan tidak dapat dibatalkan pada tahap ini.', 409);
        }
        mockState.orders[idx] = {
            ...mockState.orders[idx],
            status: 'dibatalkan',
            statusLabel: 'DIBATALKAN',
            timeline: [{ title: 'Dibatalkan', description: 'Pesanan dibatalkan oleh pembeli', state: 'done' }],
        };
        return clone(mockState.orders[idx]);
    },
};
