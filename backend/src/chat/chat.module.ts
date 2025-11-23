import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ClaudeService } from './claude.service';
import { InstantDBModule } from '../integrations/instantdb/instantdb.module';

@Module({
  imports: [InstantDBModule],
  controllers: [ChatController],
  providers: [ChatService, ClaudeService],
  exports: [ChatService, ClaudeService],
})
export class ChatModule {}
