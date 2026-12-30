import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Store } from '../owner/entities/store.entity.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { User } from '../users/entities/user.entity.js';
import { ChatController } from './chat.controller.js';
import { ChatEventsService } from './chat-events.service.js';
import { ChatService } from './chat.service.js';
import { ChatConversation } from './entities/chat-conversation.entity.js';
import { ChatMessage } from './entities/chat-message.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ChatConversation, ChatMessage, Toko, Store, User])],
  controllers: [ChatController],
  providers: [ChatService, ChatEventsService],
})
export class ChatModule {}
