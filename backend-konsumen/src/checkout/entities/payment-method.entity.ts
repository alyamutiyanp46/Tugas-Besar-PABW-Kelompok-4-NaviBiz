import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { PaymentMethodId } from '../../common/types.js';

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryColumn('text')
  id: PaymentMethodId;

  @Column('text')
  label: string;

  @Column('text')
  description: string;

  @Column('text')
  icon: string;

  @Column('integer', { default: 0 })
  sortOrder: number;
}
