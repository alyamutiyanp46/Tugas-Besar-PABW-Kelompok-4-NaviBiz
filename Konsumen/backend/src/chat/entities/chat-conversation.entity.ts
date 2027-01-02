import { Column, Entity, PrimaryColumn, Unique } from 'typeorm';

/** Percakapan antara satu konsumen (pembeli) dan satu toko/UMKM (penjual). */
@Entity('chat_conversations')
@Unique(['umkmId', 'buyerUserId'])
export class ChatConversation {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  umkmId: string;

  @Column('text')
  buyerUserId: string;

  @Column('timestamptz')
  createdAt: Date;

  @Column('timestamptz')
  updatedAt: Date;
}
