import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('talk')
  async talk(@Body() body: { message: string; history: Record<string, unknown>[] }) {
    return this.chatService.talkToLion(body?.message || '', body?.history || []);
  }
}
