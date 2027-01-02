import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('forum_posts')
export class ForumPost {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column('text')
  author: string;

  @Column('text', { default: '' })
  title: string;

  @Column('text')
  body: string;

  @Column('text', { default: 'Umum' })
  category: string;

  @Column('text', { default: '' })
  tags: string;

  @Column('text', { nullable: true })
  image: string | null;

  @Column('integer', { default: 0 })
  likes: number;

  @Column('timestamptz')
  createdAt: Date;
}
