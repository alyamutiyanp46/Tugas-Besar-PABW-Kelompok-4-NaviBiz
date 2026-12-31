import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../common/supabase/supabase.service';
import { StoreService } from '../store/store.service';

@Injectable()
export class TransactionsService {
  constructor(private readonly supabase: SupabaseService, private readonly stores: StoreService) {}

  async list(user: any, filters: Record<string, any> = {}) {
    const storeId = await this.stores.storeId(user);
    let query = this.supabase.adminClient().from('transactions').select('*').eq('store_id', storeId).order('transaction_date', { ascending: false }).order('created_at', { ascending: false });
    if (filters.type) query = query.eq('type', filters.type);
    if (filters.date_from) query = query.gte('transaction_date', filters.date_from);
    if (filters.date_to) query = query.lte('transaction_date', filters.date_to);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async create(user: any, input: Record<string, any>) {
    const type = input.type;
    const amount = Number(input.amount);
    if (!['income', 'expense'].includes(type)) throw new BadRequestException('Tipe transaksi harus income atau expense.');
    if (!Number.isFinite(amount) || amount <= 0) throw new BadRequestException('Jumlah transaksi harus lebih dari 0.');
    const transactionDate = input.transaction_date ?? new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(transactionDate) || Number.isNaN(Date.parse(`${transactionDate}T00:00:00Z`))) throw new BadRequestException('Tanggal transaksi tidak valid.');
    const storeId = await this.stores.storeId(user);
    const { data, error } = await this.supabase.adminClient().from('transactions').insert({
      store_id: storeId, type, amount, category: String(input.category ?? 'Lainnya').trim(),
      description: input.description ? String(input.description).trim() : null, transaction_date: transactionDate,
    }).select('*').single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async remove(user: any, id: string) {
    const storeId = await this.stores.storeId(user);
    const { data, error } = await this.supabase.adminClient().from('transactions').delete().eq('id', id).eq('store_id', storeId).select('id').maybeSingle();
    if (error) throw new BadRequestException(error.message);
    if (!data) throw new NotFoundException('Transaksi tidak ditemukan.');
    return null;
  }

  async chart(user: any, period: string) {
    if (!['daily', 'weekly', 'monthly'].includes(period)) throw new BadRequestException('Periode harus daily, weekly, atau monthly.');
    const today = new Date();
    const iso = (date: Date) => date.toISOString().slice(0, 10);
    let start: Date;
    let end: Date;
    if (period === 'daily') { start = new Date(today); end = new Date(today); }
    else if (period === 'monthly') { start = new Date(Date.UTC(today.getUTCFullYear(), 0, 1)); end = new Date(Date.UTC(today.getUTCFullYear(), 11, 31)); }
    else { end = new Date(today); start = new Date(today); start.setUTCDate(start.getUTCDate() - 6); }
    const transactions = await this.list(user, { date_from: iso(start), date_to: iso(end) });
    const points: Array<{ label: string; pendapatan: number; pengeluaran: number }> = [];
    if (period === 'daily') {
      for (const hour of [6, 8, 10, 12, 14, 16, 18]) points.push({ label: `${String(hour).padStart(2, '0')}:00`, pendapatan: 0, pengeluaran: 0 });
      for (const item of transactions) {
        if (item.transaction_date !== iso(today)) continue;
        const hour = new Date(item.created_at).getHours();
        const slot = [6, 8, 10, 12, 14, 16, 18].filter((value) => hour >= value).at(-1) ?? 6;
        const point = points.find((value) => value.label === `${String(slot).padStart(2, '0')}:00`)!;
        if (item.type === 'income') point.pendapatan += Number(item.amount); else point.pengeluaran += Number(item.amount);
      }
    } else if (period === 'weekly') {
      for (let i = 0; i < 7; i++) {
        const date = new Date(start); date.setUTCDate(start.getUTCDate() + i);
        const key = iso(date);
        const dayRows = transactions.filter((item) => item.transaction_date === key);
        points.push({ label: key, pendapatan: dayRows.filter((x) => x.type === 'income').reduce((s, x) => s + Number(x.amount), 0), pengeluaran: dayRows.filter((x) => x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0) });
      }
    } else {
      for (let month = 1; month <= 12; month++) {
        const rows = transactions.filter((item) => Number(item.transaction_date.slice(5, 7)) === month);
        points.push({ label: String(month), pendapatan: rows.filter((x) => x.type === 'income').reduce((s, x) => s + Number(x.amount), 0), pengeluaran: rows.filter((x) => x.type === 'expense').reduce((s, x) => s + Number(x.amount), 0) });
      }
    }
    const totals = {
      total_income: points.reduce((sum, row) => sum + row.pendapatan, 0),
      total_expense: points.reduce((sum, row) => sum + row.pengeluaran, 0),
    };
    return { totals: { ...totals, total_profit: totals.total_income - totals.total_expense }, chart: points };
  }

  async dashboard(user: any) {
    const storeId = await this.stores.storeId(user);
    const today = new Date().toISOString().slice(0, 10);
    const [products, transactions] = await Promise.all([
      this.supabase.adminClient().from('products').select('id,stock,price,cost').eq('store_id', storeId).eq('is_active', true),
      this.supabase.adminClient().from('transactions').select('type,amount').eq('store_id', storeId).eq('transaction_date', today),
    ]);
    if (products.error || transactions.error) throw new BadRequestException(products.error?.message ?? transactions.error?.message);
    const rows = transactions.data ?? [];
    const income = rows.filter((x) => x.type === 'income').reduce((sum, x) => sum + Number(x.amount), 0);
    const expense = rows.filter((x) => x.type === 'expense').reduce((sum, x) => sum + Number(x.amount), 0);
    const lowStock = (products.data ?? []).filter((x) => Number(x.stock) <= 5);
    return { date: today, omzet_hari_ini: income, laba_bersih: income - expense, total_produk: products.data?.length ?? 0, stok_hampir_habis: lowStock.length, produk_stok_rendah: lowStock };
  }
}
