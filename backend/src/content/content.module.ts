import { Module } from '@nestjs/common';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';
import { InstantDBModule } from '../integrations/instantdb/instantdb.module';

@Module({
  imports: [InstantDBModule],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
