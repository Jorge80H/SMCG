import { Module } from '@nestjs/common';
import { InstantDBService } from './instantdb.service';

@Module({
  providers: [InstantDBService],
  exports: [InstantDBService],
})
export class InstantDBModule {}
