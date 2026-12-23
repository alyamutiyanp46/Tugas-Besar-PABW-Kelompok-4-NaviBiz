// Data tren pendapatan yang dipakai bersama oleh Dashboard dan Laporan Keuangan
export const weeklyData = [
  { label: 'Sen', short: 'S', pendapatan: 850000, pengeluaran: 320000 },
  { label: 'Sel', short: 'S', pendapatan: 1200000, pengeluaran: 450000 },
  { label: 'Rab', short: 'R', pendapatan: 680000, pengeluaran: 280000 },
  { label: 'Kam', short: 'K', pendapatan: 1450000, pengeluaran: 520000 },
  { label: 'Jum', short: 'J', pendapatan: 1850000, pengeluaran: 680000 },
  { label: 'Sab', short: 'S', pendapatan: 1200000, pengeluaran: 410000 },
  { label: 'Min', short: 'M', pendapatan: 2400000, pengeluaran: 890000 },
];

export const dailyData = [
  { label: '06:00', short: '1', pendapatan: 150000, pengeluaran: 50000 },
  { label: '08:00', short: '3', pendapatan: 320000, pengeluaran: 80000 },
  { label: '10:00', short: '5', pendapatan: 480000, pengeluaran: 120000 },
  { label: '12:00', short: '7', pendapatan: 720000, pengeluaran: 200000 },
  { label: '14:00', short: '9', pendapatan: 550000, pengeluaran: 150000 },
  { label: '16:00', short: '11', pendapatan: 680000, pengeluaran: 180000 },
  { label: '18:00', short: '12', pendapatan: 350000, pengeluaran: 90000 },
];

export const monthlyData = [
  { label: 'Jan', short: 'J', pendapatan: 18500000, pengeluaran: 7200000 },
  { label: 'Feb', short: 'F', pendapatan: 21000000, pengeluaran: 8100000 },
  { label: 'Mar', short: 'M', pendapatan: 19200000, pengeluaran: 7800000 },
  { label: 'Apr', short: 'A', pendapatan: 23500000, pengeluaran: 9200000 },
  { label: 'Mei', short: 'M', pendapatan: 25800000, pengeluaran: 10100000 },
  { label: 'Jun', short: 'J', pendapatan: 28750000, pengeluaran: 11400000 },
];

// ── Dummy transactions (ditampilkan saat belum ada data nyata) ────────────────
export const dummyTransactions = [
  { id: 'd1', type: 'income',  category: 'Penjualan',   description: 'Penjualan harian Senin',    amount: 450000,   transaction_date: '2026-06-09' },
  { id: 'd2', type: 'expense', category: 'Bahan Baku',  description: 'Beli beras & minyak',        amount: 120000,   transaction_date: '2026-06-10' },
  { id: 'd3', type: 'income',  category: 'Penjualan',   description: 'Penjualan harian Rabu',      amount: 780000,   transaction_date: '2026-06-11' },
  { id: 'd4', type: 'expense', category: 'Operasional', description: 'Biaya gas & listrik',         amount: 85000,    transaction_date: '2026-06-12' },
  { id: 'd5', type: 'income',  category: 'Jasa',        description: 'Jasa catering order',        amount: 650000,   transaction_date: '2026-06-13' },
  { id: 'd6', type: 'income',  category: 'Penjualan',   description: 'Penjualan akhir pekan',      amount: 1200000,  transaction_date: '2026-06-14' },
  { id: 'd7', type: 'expense', category: 'Gaji',        description: 'Gaji karyawan minggu ini',   amount: 500000,   transaction_date: '2026-06-15' },
];

// ── Helper: hitung total dari data array ─────────────────────────────────────
export const computeTotals = (data) => {
  const total_income  = data.reduce((s, d) => s + (d.pendapatan  || 0), 0);
  const total_expense = data.reduce((s, d) => s + (d.pengeluaran || 0), 0);
  return { total_income, total_expense, total_profit: total_income - total_expense };
};

// Pre-computed totals per segment — selaras dengan grafik dashboard
export const fallbackTotals = {
  Harian:   { total_income: 3250000,   total_expense: 870000,   total_profit: 2380000   },
  Mingguan: { total_income: 9630000,   total_expense: 3550000,  total_profit: 6080000   },
  Bulanan:  { total_income: 136750000, total_expense: 53800000, total_profit: 82950000  },
};

export const getMaxValue = (data) => Math.max(...data.map(d => d.pendapatan), 1);

export const formatRupiah = (val) => {
  if (val >= 1000000) return `Rp ${(val / 1000000).toFixed(1)}jt`;
  if (val >= 1000)    return `Rp ${(val / 1000).toFixed(0)}rb`;
  return `Rp ${val}`;
};

export const dummyProducts = [
  { id: 'mock-1', product_name: 'Nasi Goreng Spesial', price: 25000, stock: 24, image_path: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=400&q=80', is_dummy: true },
  { id: 'mock-2', product_name: 'Beras Premium 5kg', price: 65000, stock: 2, image_path: 'beras_premium.png', is_dummy: true, is_raw_material: true },
  { id: 'mock-3', product_name: 'Es Teh Manis', price: 7000, stock: 12, image_path: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=400&q=80', is_dummy: true },
  { id: 'mock-4', product_name: 'Ayam Geprek', price: 22000, stock: 30, image_path: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=400&q=80', is_dummy: true },
  { id: 'mock-5', product_name: 'Minyak Goreng 1L', price: 18000, stock: 3, image_path: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80', is_dummy: true, is_raw_material: true },
  { id: 'mock-6', product_name: 'Mie Goreng Jawa', price: 20000, stock: 18, image_path: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=400&q=80', is_dummy: true },
  { id: 'mock-7', product_name: 'Kerupuk Udang', price: 3000, stock: 2, image_path: 'kerupuk_udang.png', is_dummy: true },
];
