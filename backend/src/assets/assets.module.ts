import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { AssetsController } from './assets.controller';
import { AssetsService } from './assets.service';
import { GoogleDriveModule } from '../integrations/google-drive/google-drive.module';
import { NanoBananaModule } from '../integrations/nano-banana/nano-banana.module';
import { InstantDBModule } from '../integrations/instantdb/instantdb.module';

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
    GoogleDriveModule,
    NanoBananaModule,
    InstantDBModule,
  ],
  controllers: [AssetsController],
  providers: [AssetsService],
  exports: [AssetsService],
})
export class AssetsModule {}
