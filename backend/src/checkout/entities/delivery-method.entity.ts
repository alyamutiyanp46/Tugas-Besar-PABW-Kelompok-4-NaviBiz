import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { DeliveryMethodId } from '../../common/types.js';

@Entity('delivery_methods')
export class DeliveryMethod {
  @PrimaryColumn('text')
  id: DeliveryMethodId;

  @Column('text')
  label: string;

  @Column('text')
  description: string;

  @Column('text')
  icon: string;

  @Column('integer', { default: 0 })
  fee: number;

  @Column('integer', { default: 0 })
  sortOrder: number;
}
