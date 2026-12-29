import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('promos')
export class Promo {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  badge: string;

  @Column('text')
  title: string;

  @Column('text')
  subtitle: string;

  @Column('boolean', { default: true })
  active: boolean;
}
