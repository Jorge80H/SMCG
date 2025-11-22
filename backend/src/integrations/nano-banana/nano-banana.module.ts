import { Module } from '@nestjs/common';
import { NanoBananaService } from './nano-banana.service';

@Module({
  providers: [NanoBananaService],
  exports: [NanoBananaService],
})
export class NanoBananaModule {}
