import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { Role } from '../../common/types.js';

@Entity('users')
export class User {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  name: string;

  @Column('text', { unique: true })
  email: string;

  @Column('text', { unique: true })
  phone: string;

  @Column('text')
  passwordHash: string;

  /** ID akun di Supabase Auth (auth.users.id). Null jika akun belum dimigrasi. */
  @Column('uuid', { name: 'auth_user_id', nullable: true })
  authUserId: string | null;

  @Column('text', { default: 'Lokasi belum diatur' })
  location: string;

  @Column('text', { nullable: true })
  avatarUrl: string | null;

  @Column('text', { default: 'konsumen' })
  role: Role;

  @Column('integer', { default: 0 })
  rewardPoints: number;

  @Column('timestamptz')
  createdAt: Date;
}
