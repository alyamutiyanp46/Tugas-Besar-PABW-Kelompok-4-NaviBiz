import { Body, Controller, Get, HttpCode, Param, Post, Sse, UseGuards } from '@nestjs/common';
import type { Observable } from 'rxjs';
import type { MessageEvent } from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { ChatEventsService } from './chat-events.service.js';
import { ChatService } from './chat.service.js';
import { OpenConversationDto, SendChatMessageDto } from './dto/chat.dto.js';
import { SseAuthGuard } from './sse-auth.guard.js';

/** Chat langsung antara konsumen (pembeli) dan pemilik UMKM (penjual). */
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatEvents: ChatEventsService,
  ) {}

  @Get('conversations')
  @UseGuards(AuthGuard)
  listConversations(@CurrentUserId() userId: string) {
    return this.chatService.listConversations(userId);
  }

  @Post('conversations')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  openConversation(@CurrentUserId() userId: string, @Body() dto: OpenConversationDto) {
    return this.chatService.openConversation(userId, dto);
  }

  @Get('conversations/:id/messages')
  @UseGuards(AuthGuard)
  getMessages(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.chatService.getThread(userId, id);
  }

  @Post('conversations/:id/messages')
  @UseGuards(AuthGuard)
  sendMessage(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: SendChatMessageDto,
  ) {
    return this.chatService.sendMessage(userId, id, dto.text);
  }

  @Sse('events')
  @UseGuards(SseAuthGuard)
  events(@CurrentUserId() userId: string): Observable<MessageEvent> {
    return this.chatEvents.streamFor(userId);
  }
}
