import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('addresses')
export class Address {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  userId: string;

  @Column('text')
  label: string;

  @Column('text')
  recipient: string;

  @Column('text')
  phone: string;

  @Column('text')
  street: string;

  @Column('text')
  city: string;

  @Column('text')
  province: string;

  @Column('text')
  postalCode: string;

  @Column('boolean', { default: false })
  isPrimary: boolean;

  @Column('timestamptz')
  createdAt: Date;
}
