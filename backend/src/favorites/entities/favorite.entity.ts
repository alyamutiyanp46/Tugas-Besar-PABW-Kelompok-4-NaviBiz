import { Column, Entity, PrimaryColumn, Unique } from 'typeorm';

@Entity('favorites')
@Unique(['userId', 'umkmId'])
export class Favorite {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  userId: string;

  @Column('text')
  umkmId: string;

  @Column('timestamptz')
  createdAt: Date;
}
