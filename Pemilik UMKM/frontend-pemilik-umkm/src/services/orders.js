import axios from 'axios';

// Backend Konsumen (port 3003) adalah sumber data pesanan bersama.
// Frontend Pemilik memakai token Supabase Auth yang sama dengan backend Pemilik.
const ordersApi = axios.create({
  baseURL: import.meta.env.VITE_ORDERS_API_URL || 'http://localhost:3003/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

ordersApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('navibiz_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const initials = (name = '') =>
  String(name)
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase() || '?';

export function orderTime(date) {
  if (!date) return '';
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} jam lalu`;
  return `${Math.floor(minutes / 1440)} hari lalu`;
}

export function orderTotal(order) {
  if (typeof order?.total === 'number') return order.total;
  return (order?.items || []).reduce((sum, item) => sum + Number(item.qty || item.quantity || 0) * Number(item.price || item.unitPrice || 0), 0);
}

export function formatAddress(address) {
  if (!address) return 'Ambil di toko';
  if (typeof address === 'string') return address;
  return [address.street, address.city, address.province, address.postalCode].filter(Boolean).join(', ') || 'Alamat tidak tersedia';
}

const DELIVERY_STAGE = {
  disiapkan: 'Disiapkan',
  dalam_pengiriman: 'Dalam Pengiriman',
  terkirim: 'Terkirim',
  dibatalkan: 'Dibatalkan',
};

export function mapOrder(order) {
  if (!order) return null;
  let uiStatus = 'Baru';
  if (order.status === 'selesai') uiStatus = 'Selesai';
  else if (order.status === 'dibatalkan') uiStatus = 'Ditolak';
  else if (order.status === 'diproses') uiStatus = order.confirmedAt ? 'Diproses' : 'Baru';
  else if (order.status === 'dikirim') uiStatus = 'Diproses';

  const pickup = order.deliveryMethod === 'pickup';
  const method = pickup
    ? 'Ambil Sendiri'
    : order.courier?.name
      ? `Kurir Toko (${order.courier.name})`
      : 'Kurir Toko';
  const stage =
    DELIVERY_STAGE[order.pengiriman?.status] ||
    (order.status === 'selesai' ? 'Terkirim' : order.status === 'dikirim' ? 'Dalam Pengiriman' : 'Disiapkan');

  return {
    id: order.id,
    code: order.code,
    invoiceNo: order.invoiceNo || '',
    raw: order,
    rawStatus: order.status,
    status: uiStatus,
    confirmedAt: order.confirmedAt || null,
    customer_name: order.customerName || order.address?.recipient || 'Pelanggan',
    phone: order.customerPhone || order.address?.phone || '',
    address: order.address && typeof order.address === 'object' ? formatAddress(order.address) : (order.address || 'Ambil di toko'),
    created_at: order.createdAt,
    items: (order.items || []).map((item) => ({
      name: item.name,
      qty: item.quantity,
      price: item.unitPrice,
      notes: item.notes || '',
      selectedOptions: item.selectedOptions || [],
      imageIcon: item.imageIcon || '📦',
      productId: item.productId,
    })),
    subtotal: order.subtotal,
    shipping: order.shipping,
    discount: order.discount,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    notes: order.notes || '',
    reason: order.cancelReason || (order.status === 'dibatalkan' && !order.cancelReason ? 'Dibatalkan' : ''),
    rating: order.reviewed ? 5 : null,
    pickup,
    delivery: {
      method,
      pickup,
      fee: order.shipping || 0,
      estimate: order.etaText || '30 menit',
      stage,
      rawStatus: order.pengiriman?.status || null,
      pengirimanId: order.pengiriman?.id || null,
      alamatTujuan: order.pengiriman?.alamatTujuan || (order.address ? formatAddress(order.address) : 'Ambil di toko'),
    },
    timeline: order.timeline || [],
  };
}

const unwrap = (response) => response?.data?.data ?? response?.data;

function friendlyError(error, fallback) {
  const message = error?.response?.data?.message;
  if (Array.isArray(message)) return message.join(', ');
  if (typeof message === 'string' && message) return message;
  if (error?.response?.status === 401 || error?.response?.status === 403) {
    return 'Sesi tidak valid atau akun Pemilik belum tersinkron ke data Konsumen. Coba logout lalu login ulang.';
  }
  return fallback || 'Permintaan gagal. Periksa koneksi backend.';
}

export const ordersService = {
  async listOrders(status = 'semua') {
    try {
      const response = await ordersApi.get('/owner/pesanan', {
        params: { status, page: 1, pageSize: 100 },
      });
      const data = unwrap(response) || {};
      const items = Array.isArray(data) ? data : data.items || [];
      return items.map(mapOrder);
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal memuat pesanan masuk.'));
    }
  },

  async getOrder(id) {
    try {
      const response = await ordersApi.get(`/owner/pesanan/${encodeURIComponent(id)}`);
      return mapOrder(unwrap(response));
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal memuat detail pesanan.'));
    }
  },

  async confirmOrder(id, deliveryInput = null) {
    try {
      const response = await ordersApi.post(`/owner/pesanan/${encodeURIComponent(id)}/konfirmasi`, {});
      let data = unwrap(response);
      if (deliveryInput && !deliveryInput.pickup) {
        const payload = {
          alamatTujuan: deliveryInput.alamatTujuan,
          estimasiTiba: deliveryInput.estimasiMenit,
        };
        if (deliveryInput.catatan) payload.catatan = deliveryInput.catatan;
        if (deliveryInput.kurir) payload.kurir = deliveryInput.kurir;
        try {
          await ordersApi.put(`/owner/pesanan/${encodeURIComponent(id)}/pengiriman`, payload);
        } catch (error) {
          // Konfirmasi sudah tersimpan; pengiriman masih bisa diatur ulang.
          throw new Error(friendlyError(error, 'Pesanan dikonfirmasi, tetapi pengiriman gagal disimpan.'));
        }
        const refreshed = await ordersApi.get(`/owner/pesanan/${encodeURIComponent(id)}`);
        data = unwrap(refreshed);
      }
      return mapOrder(data);
    } catch (error) {
      if (error?.message && !error?.response) throw error;
      throw new Error(friendlyError(error, 'Gagal mengonfirmasi pesanan.'));
    }
  },

  async rejectOrder(id, reason) {
    try {
      const response = await ordersApi.patch(`/owner/pesanan/${encodeURIComponent(id)}/status`, {
        status: 'dibatalkan',
        statusLabel: 'DITOLAK',
        cancelReason: reason,
      });
      return mapOrder(unwrap(response));
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal menolak pesanan.'));
    }
  },

  async shipOrder(id) {
    try {
      const response = await ordersApi.patch(`/owner/pesanan/${encodeURIComponent(id)}/status`, {
        status: 'dikirim',
        statusLabel: 'DALAM PENGIRIMAN',
      });
      return mapOrder(unwrap(response));
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal mengubah status pengiriman.'));
    }
  },

  async completeOrder(id) {
    try {
      const response = await ordersApi.patch(`/owner/pesanan/${encodeURIComponent(id)}/status`, {
        status: 'selesai',
        statusLabel: 'SELESAI',
      });
      return mapOrder(unwrap(response));
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal menyelesaikan pesanan.'));
    }
  },

  async updateDelivery(id, payload) {
    try {
      await ordersApi.put(`/owner/pesanan/${encodeURIComponent(id)}/pengiriman`, payload);
      const refreshed = await ordersApi.get(`/owner/pesanan/${encodeURIComponent(id)}`);
      return mapOrder(unwrap(refreshed));
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal menyimpan pengiriman.'));
    }
  },

  async getFeedback() {
    try {
      const response = await ordersApi.get('/owner/feedback');
      return unwrap(response) || { ulasan: [], laporan: [], rating: 0, totalUlasan: 0, toko: null };
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal memuat ulasan dan laporan.'));
    }
  },

  async processReport(id, solusi) {
    try {
      const response = await ordersApi.patch(`/owner/laporan/${encodeURIComponent(id)}/proses`, { solusi });
      return unwrap(response);
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal mengirim solusi laporan.'));
    }
  },

  async openConversationForOrder(order) {
    try {
      const payload = order?.phone ? { buyerPhone: order.phone } : {};
      const response = await ordersApi.post('/chat/conversations', payload);
      return response.data;
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal membuka percakapan dengan pelanggan.'));
    }
  },

  async getConversationMessages(conversationId) {
    try {
      const response = await ordersApi.get(`/chat/conversations/${encodeURIComponent(conversationId)}/messages`);
      return response.data;
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal memuat pesan.'));
    }
  },

  async sendChatMessage(conversationId, text) {
    try {
      const response = await ordersApi.post(`/chat/conversations/${encodeURIComponent(conversationId)}/messages`, { text });
      return response.data;
    } catch (error) {
      throw new Error(friendlyError(error, 'Gagal mengirim pesan.'));
    }
  },
};
