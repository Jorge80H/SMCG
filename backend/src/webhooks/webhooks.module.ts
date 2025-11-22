import { Module } from '@nestjs/common';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';
import { InstantDBModule } from '../integrations/instantdb/instantdb.module';
import { ContentModule } from '../content/content.module';

@Module({
  imports: [InstantDBModule, ContentModule],
  controllers: [WebhooksController],
  providers: [WebhooksService],
  exports: [WebhooksService],
})
export class WebhooksModule {}
