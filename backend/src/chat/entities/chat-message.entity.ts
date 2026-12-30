import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/** Pesan dalam sebuah percakapan chat. */
@Entity('chat_messages')
export class ChatMessage {
  @PrimaryColumn('text')
  id: string;

  @Index()
  @Column('text')
  conversationId: string;

  @Column('text')
  senderUserId: string;

  @Column('text')
  text: string;

  @Column('timestamptz')
  createdAt: Date;
}
