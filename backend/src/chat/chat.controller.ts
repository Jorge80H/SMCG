import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChatService } from './chat.service';
import { SendMessageDto, CreateConversationDto } from './dto/chat.dto';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('send')
  async sendMessage(@Request() req, @Body() sendMessageDto: SendMessageDto) {
    const businessId = req.user.id;
    return this.chatService.sendMessage(businessId, sendMessageDto);
  }

  @Post('conversations')
  async createConversation(
    @Request() req,
    @Body() createConversationDto: Omit<CreateConversationDto, 'businessId'>,
  ) {
    const businessId = req.user.id;
    return this.chatService.createConversation({
      ...createConversationDto,
      businessId,
    });
  }

  @Get('conversations')
  async getConversations(@Request() req) {
    const businessId = req.user.id;
    return this.chatService.getConversations(businessId);
  }

  @Get('conversations/:id')
  async getConversation(@Request() req, @Param('id') conversationId: string) {
    return this.chatService.getConversation(conversationId);
  }

  @Post('conversations/:id/archive')
  async archiveConversation(@Param('id') conversationId: string) {
    return this.chatService.archiveConversation(conversationId);
  }

  @Delete('conversations/:id')
  async deleteConversation(@Param('id') conversationId: string) {
    return this.chatService.deleteConversation(conversationId);
  }

  @Post('generate-content')
  async generateContent(@Request() req, @Body() body: { request: string }) {
    const businessId = req.user.id;
    return this.chatService.generateContentFromChat(businessId, body.request);
  }
}
