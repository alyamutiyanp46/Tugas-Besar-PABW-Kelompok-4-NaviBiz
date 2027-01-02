import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type OwnerTransactionType = 'income' | 'expense';

@Entity('owner_transactions')
export class OwnerTransaction {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column('integer')
  storeId: number;

  @Column('text')
  type: OwnerTransactionType;

  @Column('float')
  amount: number;

  @Column('text')
  category: string;

  @Column('text', { nullable: true })
  description: string | null;

  /** Tanggal transaksi format YYYY-MM-DD. */
  @Column('text')
  transactionDate: string;

  @Column('timestamptz')
  createdAt: Date;
}
