const KEY = 'navibiz_incoming_orders_v1';
const seeds = [
  { id: 1001, customer_name: 'Andi Pratama', phone: '+62 812-3456-7890', address: 'Jl. Merdeka No. 5, Jakarta', status: 'Baru', minutes: 5, items: [{ name: 'Nasi Goreng Spesial', qty: 2, price: 25000 }, { name: 'Es Teh Manis', qty: 1, price: 7000 }] },
  { id: 1002, customer_name: 'Siti Aminah', phone: '+62 821-1122-3344', address: 'Jakarta', status: 'Diproses', minutes: 12, items: [{ name: 'Ayam Geprek', qty: 3, price: 22000 }] },
  { id: 1003, customer_name: 'Budi Santoso', phone: '+62 813-9988-7766', address: 'Jl. Sudirman Blok B, Bogor', status: 'Selesai', minutes: 60, rating: 5, items: [{ name: 'Mie Goreng Jawa', qty: 1, price: 20000 }, { name: 'Kopi Susu Gula Aren', qty: 2, price: 18000 }] },
  { id: 1004, customer_name: 'Dewi Lestari', phone: '+62 856-5544-3322', address: 'Jakarta', status: 'Baru', minutes: 120, items: [{ name: 'Roti Bakar Coklat', qty: 4, price: 15000 }] },
  { id: 1005, customer_name: 'Rudi Hartono', phone: '+62 877-9876-5432', address: 'Jl. Kebayoran Baru No. 8', status: 'Ditolak', minutes: 180, reason: 'Stok produk habis', items: [{ name: 'Nasi Goreng Spesial', qty: 1, price: 25000 }, { name: 'Ayam Geprek', qty: 1, price: 22000 }] },
];

export const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const orderTotal = (order) => order.items.reduce((sum, item) => sum + item.qty * item.price, 0);
export const initials = (name) => name.split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
export function orderTime(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  return minutes < 1 ? 'Baru saja' : minutes < 60 ? minutes + ' menit lalu' : Math.floor(minutes / 60) + ' jam lalu';
}
export function getOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) return saved;
  } catch {}
  const orders = seeds.map(({ minutes, ...order }) => ({
    ...order, created_at: new Date(Date.now() - minutes * 60000).toISOString(),
    delivery: { method: 'Kurir Toko', fee: 0, estimate: '30 menit' }, messages: [],
  }));
  localStorage.setItem(KEY, JSON.stringify(orders));
  return orders;
}
export function updateOrder(id, changes) {
  const orders = getOrders().map((order) => String(order.id) === String(id) ? { ...order, ...changes } : order);
  localStorage.setItem(KEY, JSON.stringify(orders));
  window.dispatchEvent(new Event('navibiz-orders-updated'));
  return orders.find((order) => String(order.id) === String(id));
}