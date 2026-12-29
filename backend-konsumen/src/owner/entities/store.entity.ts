import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('stores')
export class Store {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column('text')
  ownerUserId: string;

  @Column('text', { nullable: true })
  umkmId: string | null;

  @Column('text')
  storeName: string;

  @Column('text')
  address: string;

  @Column('text')
  whatsappNumber: string;

  @Column('integer')
  businessCategoryId: number;

  @Column('text', { default: '' })
  businessCategoryOther: string;

  @Column('integer', { default: 1 })
  setupStep: number;

  @Column('text', { default: 'draft' })
  setupStatus: string;

  @Column('timestamptz')
  createdAt: Date;
}
