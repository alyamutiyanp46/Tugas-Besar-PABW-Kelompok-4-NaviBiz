import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service.js';
import type {
  ChartQueryDto,
  CreateTransactionDto,
  ListTransactionsQueryDto,
} from './dto/transaction.dto.js';
import {
  OwnerTransaction,
  type OwnerTransactionType,
} from './entities/owner-transaction.entity.js';
import { StoreService } from './store.service.js';

export interface OwnerTransactionResponse {
  id: number;
  store_id: number;
  type: OwnerTransactionType;
  amount: number;
  category: string;
  description: string | null;
  transaction_date: string;
  created_at: string;
}

export interface ChartPoint {
  label: string;
  short: string;
  pendapatan: number;
  pengeluaran: number;
}

export interface ChartResponse {
  chart: ChartPoint[];
  totals: {
    total_income: number;
    total_expense: number;
    total_profit: number;
  };
}

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DAILY_SLOTS = [6, 8, 10, 12, 14, 16, 18];

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(OwnerTransaction)
    private readonly transactions: Repository<OwnerTransaction>,
    private readonly storeService: StoreService,
    private readonly usersService: UsersService,
  ) {}

  private toResponse(transaction: OwnerTransaction): OwnerTransactionResponse {
    return {
      id: transaction.id,
      store_id: transaction.storeId,
      type: transaction.type,
      amount: Number(transaction.amount),
      category: transaction.category,
      description: transaction.description,
      transaction_date: transaction.transactionDate,
      created_at:
        transaction.createdAt instanceof Date
          ? transaction.createdAt.toISOString()
          : String(transaction.createdAt),
    };
  }

  private async storeFor(userId: string) {
    const user = await this.usersService.findById(userId);
    return this.storeService.ensureStoreForUser(user);
  }

  async list(
    userId: string,
    query: ListTransactionsQueryDto,
  ): Promise<OwnerTransactionResponse[]> {
    const store = await this.storeFor(userId);
    const rows = await this.transactions.find({
      where: { storeId: store.id },
      order: { transactionDate: 'DESC', id: 'DESC' },
    });

    return rows
      .filter((row) => {
        if (query.type && row.type !== query.type) return false;
        if (query.date_from && row.transactionDate < query.date_from) return false;
        if (query.date_to && row.transactionDate > query.date_to) return false;
        return true;
      })
      .map((row) => this.toResponse(row));
  }

  async get(userId: string, id: number): Promise<OwnerTransactionResponse> {
    const store = await this.storeFor(userId);
    const transaction = await this.transactions.findOne({
      where: { id, storeId: store.id },
    });
    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan.');
    return this.toResponse(transaction);
  }

  async create(
    userId: string,
    dto: CreateTransactionDto,
  ): Promise<OwnerTransactionResponse> {
    const store = await this.storeFor(userId);

    const type = dto.type?.trim();
    if (type !== 'income' && type !== 'expense') {
      throw new UnprocessableEntityException('Tipe transaksi harus income atau expense.');
    }
    const amount = Number(dto.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new UnprocessableEntityException('Jumlah transaksi harus lebih dari 0.');
    }

    const transaction = await this.transactions.save(
      this.transactions.create({
        storeId: store.id,
        type,
        amount,
        category: dto.category?.trim() || 'Lainnya',
        description: dto.description?.trim() || null,
        transactionDate: dto.transaction_date?.trim() || toDateKey(new Date()),
        createdAt: new Date(),
      }),
    );
    return this.toResponse(transaction);
  }

  async remove(userId: string, id: number): Promise<null> {
    const store = await this.storeFor(userId);
    const transaction = await this.transactions.findOne({
      where: { id, storeId: store.id },
    });
    if (!transaction) throw new NotFoundException('Transaksi tidak ditemukan.');
    await this.transactions.remove(transaction);
    return null;
  }

  async chart(userId: string, query: ChartQueryDto): Promise<ChartResponse> {
    const store = await this.storeFor(userId);
    const rows = await this.transactions.find({ where: { storeId: store.id } });
    const today = new Date();
    const todayKey = toDateKey(today);
    const period =
      query.period === 'daily' || query.period === 'monthly' || query.period === 'weekly'
        ? query.period
        : 'weekly';

    const chart: ChartPoint[] = [];

    if (period === 'weekly') {
      for (let i = 6; i >= 0; i -= 1) {
        const date = addDays(today, -i);
        const key = toDateKey(date);
        const label = DAY_NAMES[date.getDay()];
        chart.push({
          label,
          short: label.charAt(0),
          ...this.sumRows(rows.filter((row) => row.transactionDate === key)),
        });
      }
    } else if (period === 'monthly') {
      const year = today.getFullYear();
      for (let month = 1; month <= 12; month += 1) {
        const prefix = `${year}-${String(month).padStart(2, '0')}`;
        const label = MONTH_NAMES[month];
        chart.push({
          label,
          short: label.charAt(0),
          ...this.sumRows(rows.filter((row) => row.transactionDate.startsWith(prefix))),
        });
      }
    } else {
      const buckets = new Map<number, { pendapatan: number; pengeluaran: number }>(
        DAILY_SLOTS.map((slot) => [slot, { pendapatan: 0, pengeluaran: 0 }]),
      );
      for (const row of rows.filter((item) => item.transactionDate === todayKey)) {
        const createdAt = new Date(row.createdAt);
        const hour = Number.isNaN(createdAt.getTime()) ? 0 : createdAt.getHours();
        let bucket = DAILY_SLOTS[0];
        for (const slot of DAILY_SLOTS) {
          if (hour >= slot) bucket = slot;
        }
        const entry = buckets.get(bucket)!;
        if (row.type === 'income') entry.pendapatan += Number(row.amount);
        else entry.pengeluaran += Number(row.amount);
      }
      DAILY_SLOTS.forEach((slot, index) => {
        const entry = buckets.get(slot)!;
        chart.push({
          label: `${String(slot).padStart(2, '0')}:00`,
          short: String(index + 1),
          pendapatan: entry.pendapatan,
          pengeluaran: entry.pengeluaran,
        });
      });
    }

    const year = today.getFullYear();
    const dateFrom =
      period === 'daily'
        ? todayKey
        : period === 'monthly'
          ? `${year}-01-01`
          : toDateKey(addDays(today, -6));
    const dateTo = period === 'monthly' ? `${year}-12-31` : todayKey;
    const totals = this.sumRows(
      rows.filter(
        (row) => row.transactionDate >= dateFrom && row.transactionDate <= dateTo,
      ),
    );

    return {
      chart,
      totals: {
        total_income: totals.pendapatan,
        total_expense: totals.pengeluaran,
        total_profit: totals.pendapatan - totals.pengeluaran,
      },
    };
  }

  private sumRows(rows: OwnerTransaction[]): { pendapatan: number; pengeluaran: number } {
    let pendapatan = 0;
    let pengeluaran = 0;
    for (const row of rows) {
      if (row.type === 'income') pendapatan += Number(row.amount);
      else pengeluaran += Number(row.amount);
    }
    return { pendapatan, pengeluaran };
  }
}
