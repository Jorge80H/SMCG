import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ContentModule } from './content/content.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { InstantDBModule } from './integrations/instantdb/instantdb.module';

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
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
