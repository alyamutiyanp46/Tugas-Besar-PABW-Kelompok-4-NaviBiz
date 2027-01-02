import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('forum_comments')
export class ForumComment {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column('integer')
  forumId: number;

  @Column('text')
  author: string;

  @Column('text')
  text: string;

  @Column('timestamptz')
  createdAt: Date;
}
