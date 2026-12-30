import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('business_categories')
export class BusinessCategory {
  @PrimaryColumn('integer')
  id: number;

  @Column('text')
  name: string;
}
