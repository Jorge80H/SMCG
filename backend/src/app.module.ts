import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ContentModule } from './content/content.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { InstantDBModule } from './integrations/instantdb/instantdb.module';
import { GoogleDriveModule } from './integrations/google-drive/google-drive.module';
import { NanoBananaModule } from './integrations/nano-banana/nano-banana.module';
import { AssetsModule } from './assets/assets.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    ContentModule,
    WebhooksModule,
    InstantDBModule,
    GoogleDriveModule,
    NanoBananaModule,
    AssetsModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
