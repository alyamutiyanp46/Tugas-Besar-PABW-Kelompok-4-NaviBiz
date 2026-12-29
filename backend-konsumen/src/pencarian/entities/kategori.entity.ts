import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('categories')
export class Kategori {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  name: string;

  @Column('text')
  icon: string;

  @Column('text')
  tone: string;

  @Column('integer', { default: 0 })
  sortOrder: number;
}
