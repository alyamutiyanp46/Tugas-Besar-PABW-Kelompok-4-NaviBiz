import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { newId } from '../common/utils/id.js';
import { normalizePhone } from '../common/utils/phone.js';
import { Store } from '../owner/entities/store.entity.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { User } from '../users/entities/user.entity.js';
import type { OpenConversationDto } from './dto/chat.dto.js';
import { ChatEventsService } from './chat-events.service.js';
import { ChatConversation } from './entities/chat-conversation.entity.js';
import { ChatMessage } from './entities/chat-message.entity.js';

export interface ChatMessageResponse {
  id: string;
  conversationId: string;
  senderUserId: string;
  text: string;
  createdAt: string;
}

export interface ChatConversationResponse {
  id: string;
  umkmId: string;
  umkmName: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  createdAt: string;
  updatedAt: string;
  lastMessage: {
    text: string;
    senderUserId: string;
    createdAt: string;
  } | null;
}

export interface ChatThreadResponse {
  conversation: ChatConversationResponse;
  messages: ChatMessageResponse[];
}

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatConversation)
    private readonly conversations: Repository<ChatConversation>,
    @InjectRepository(ChatMessage) private readonly messages: Repository<ChatMessage>,
    @InjectRepository(Toko) private readonly tokos: Repository<Toko>,
    @InjectRepository(Store) private readonly stores: Repository<Store>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly chatEvents: ChatEventsService,
  ) {}

  private publishConversation(
    conversation: ChatConversationResponse,
    sellerUserId: string | null | undefined,
    buyerUserId: string,
  ): void {
    const data = { type: 'conversation', conversationId: conversation.id, conversation };
    this.chatEvents.publish(buyerUserId, data);
    if (sellerUserId && sellerUserId !== buyerUserId) {
      this.chatEvents.publish(sellerUserId, data);
    }
  }

  /**
   * Cari pembeli berdasarkan nomor WhatsApp. Nomor tersimpan bisa dalam
   * format berbeda (`+62...`, `08...`, atau tanpa awalan), jadi keduanya
   * dinormalisasi sebelum dibandingkan.
   */
  private async findBuyerByPhone(phone: string): Promise<User | null> {
    const target = normalizePhone(phone);
    if (!target) return null;
    const candidates = await this.users.find();
    return (
      candidates.find((user) => normalizePhone(user.phone) === target) ?? null
    );
  }

  /** Toko milik akun pemilik UMKM (null bila akun bukan pemilik toko). */
  private async findSellerToko(userId: string): Promise<Toko | null> {
    const owned = await this.tokos.findOne({ where: { ownerUserId: userId } });
    if (owned) return owned;
    const store = await this.stores.findOne({ where: { ownerUserId: userId } });
    if (store?.umkmId) return this.tokos.findOne({ where: { id: store.umkmId } });
    return null;
  }

  private toMessageResponse(message: ChatMessage): ChatMessageResponse {
    return {
      id: message.id,
      conversationId: message.conversationId,
      senderUserId: message.senderUserId,
      text: message.text,
      createdAt: new Date(message.createdAt).toISOString(),
    };
  }

  private buildConversationResponse(
    conversation: ChatConversation,
    toko: Toko | undefined,
    buyer: User | undefined,
    lastMessage: ChatMessage | null,
  ): ChatConversationResponse {
    return {
      id: conversation.id,
      umkmId: conversation.umkmId,
      umkmName: toko?.name ?? 'UMKM',
      buyerId: conversation.buyerUserId,
      buyerName: buyer?.name ?? 'Pelanggan',
      buyerPhone: buyer?.phone ?? '',
      createdAt: new Date(conversation.createdAt).toISOString(),
      updatedAt: new Date(conversation.updatedAt).toISOString(),
      lastMessage: lastMessage
        ? {
            text: lastMessage.text,
            senderUserId: lastMessage.senderUserId,
            createdAt: new Date(lastMessage.createdAt).toISOString(),
          }
        : null,
    };
  }

  private async getConversationResponse(
    conversation: ChatConversation,
    lastMessage?: ChatMessage | null,
  ): Promise<ChatConversationResponse> {
    const [toko, buyer, latest] = await Promise.all([
      this.tokos.findOne({ where: { id: conversation.umkmId } }),
      this.users.findOne({ where: { id: conversation.buyerUserId } }),
      lastMessage !== undefined
        ? Promise.resolve(lastMessage)
        : this.messages.findOne({
            where: { conversationId: conversation.id },
            order: { createdAt: 'DESC' },
          }),
    ]);
    return this.buildConversationResponse(conversation, toko ?? undefined, buyer ?? undefined, latest ?? null);
  }

  private async assertParticipant(userId: string, conversation: ChatConversation): Promise<void> {
    if (conversation.buyerUserId === userId) return;
    const toko = await this.tokos.findOne({ where: { id: conversation.umkmId } });
    if (toko?.ownerUserId === userId) return;
    throw new ForbiddenException('Kamu tidak memiliki akses ke percakapan ini.');
  }

  private async findOrCreateConversation(
    umkmId: string,
    buyerUserId: string,
  ): Promise<ChatConversationResponse> {
    let conversation = await this.conversations.findOne({ where: { umkmId, buyerUserId } });
    if (!conversation) {
      const now = new Date();
      try {
        conversation = await this.conversations.save(
          this.conversations.create({
            id: newId('chat'),
            umkmId,
            buyerUserId,
            createdAt: now,
            updatedAt: now,
          }),
        );
      } catch (error) {
        // Bila dua request membuat percakapan yang sama hampir bersamaan,
        // pakai baris yang sudah tersimpan oleh request pertama.
        const existing = await this.conversations.findOne({ where: { umkmId, buyerUserId } });
        if (!existing) throw error;
        conversation = existing;
      }
    }
    return this.getConversationResponse(conversation);
  }

  /** Daftar percakapan: pembeli melihat miliknya, pemilik toko melihat chat masuk tokonya. */
  async listConversations(userId: string): Promise<ChatConversationResponse[]> {
    const sellerToko = await this.findSellerToko(userId);
    const rows = sellerToko
      ? await this.conversations.find({
          where: { umkmId: sellerToko.id },
          order: { updatedAt: 'DESC' },
        })
      : await this.conversations.find({
          where: { buyerUserId: userId },
          order: { updatedAt: 'DESC' },
        });
    if (rows.length === 0) return [];

    const [tokos, buyers, messages] = await Promise.all([
      this.tokos.find({ where: { id: In([...new Set(rows.map((row) => row.umkmId))]) } }),
      this.users.find({ where: { id: In([...new Set(rows.map((row) => row.buyerUserId))]) } }),
      this.messages.find({
        where: { conversationId: In(rows.map((row) => row.id)) },
        order: { createdAt: 'DESC' },
      }),
    ]);
    const tokoById = new Map(tokos.map((toko) => [toko.id, toko]));
    const buyerById = new Map(buyers.map((buyer) => [buyer.id, buyer]));
    const lastByConversation = new Map<string, ChatMessage>();
    for (const message of messages) {
      if (!lastByConversation.has(message.conversationId)) {
        lastByConversation.set(message.conversationId, message);
      }
    }

    return rows.map((row) =>
      this.buildConversationResponse(
        row,
        tokoById.get(row.umkmId),
        buyerById.get(row.buyerUserId),
        lastByConversation.get(row.id) ?? null,
      ),
    );
  }

  /** Buka (atau buat) percakapan antara pembeli dan toko. */
  async openConversation(
    userId: string,
    dto: OpenConversationDto,
  ): Promise<ChatConversationResponse> {
    const currentUser = await this.users.findOne({ where: { id: userId } });
    if (!currentUser) throw new NotFoundException('Pengguna tidak ditemukan.');

    const sellerToko = await this.findSellerToko(userId);
    if (sellerToko) {
      const buyer = dto.buyerId
        ? await this.users.findOne({ where: { id: dto.buyerId } })
        : dto.buyerPhone
          ? await this.findBuyerByPhone(dto.buyerPhone)
          : null;
      if (!buyer) throw new NotFoundException('Pelanggan belum terdaftar di NaviBiz.');
      if (buyer.id === userId) {
        throw new BadRequestException('Tidak dapat memulai chat dengan diri sendiri.');
      }
      const conversation = await this.findOrCreateConversation(sellerToko.id, buyer.id);
      this.publishConversation(conversation, sellerToko.ownerUserId, buyer.id);
      return conversation;
    }

    const umkmId = dto.umkmId?.trim();
    if (!umkmId) throw new BadRequestException('umkmId wajib diisi.');
    const toko = await this.tokos.findOne({ where: { id: umkmId } });
    if (!toko) throw new NotFoundException('UMKM tidak ditemukan.');
    if (toko.ownerUserId === userId) {
      throw new BadRequestException('Tidak dapat memulai chat dengan toko sendiri.');
    }
    const conversation = await this.findOrCreateConversation(toko.id, userId);
    this.publishConversation(conversation, toko.ownerUserId, userId);
    return conversation;
  }

  async getThread(userId: string, conversationId: string): Promise<ChatThreadResponse> {
    const conversation = await this.conversations.findOne({ where: { id: conversationId } });
    if (!conversation) throw new NotFoundException('Percakapan tidak ditemukan.');
    await this.assertParticipant(userId, conversation);

    const rows = await this.messages.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
    });
    return {
      conversation: await this.getConversationResponse(conversation, rows[rows.length - 1] ?? null),
      messages: rows.map((message) => this.toMessageResponse(message)),
    };
  }

  async sendMessage(
    userId: string,
    conversationId: string,
    text: string,
  ): Promise<ChatMessageResponse> {
    const conversation = await this.conversations.findOne({ where: { id: conversationId } });
    if (!conversation) throw new NotFoundException('Percakapan tidak ditemukan.');
    await this.assertParticipant(userId, conversation);

    const cleanText = text.trim();
    if (!cleanText) throw new BadRequestException('Pesan tidak boleh kosong.');

    const now = new Date();
    const message = await this.messages.save(
      this.messages.create({
        id: newId('msg'),
        conversationId,
        senderUserId: userId,
        text: cleanText,
        createdAt: now,
      }),
    );
    conversation.updatedAt = now;
    await this.conversations.save(conversation);

    const response = this.toMessageResponse(message);
    const [toko, buyer] = await Promise.all([
      this.tokos.findOne({ where: { id: conversation.umkmId } }),
      this.users.findOne({ where: { id: conversation.buyerUserId } }),
    ]);
    const conversationResponse = this.buildConversationResponse(
      conversation,
      toko ?? undefined,
      buyer ?? undefined,
      message,
    );
    const eventData = {
      type: 'message',
      conversationId,
      message: response,
      conversation: conversationResponse,
    };
    this.chatEvents.publish(conversation.buyerUserId, eventData);
    if (toko?.ownerUserId && toko.ownerUserId !== conversation.buyerUserId) {
      this.chatEvents.publish(toko.ownerUserId, eventData);
    }
    return response;
  }
}
