import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { LocationModule } from '../location/location.module';
import { ReportsModule } from '../reports/reports.module';
import { SYNC_QUEUE } from './sync.constants';
import { SyncController } from './sync.controller';
import { SyncProcessor } from './sync.processor';
import { SyncService } from './sync.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: SYNC_QUEUE }),
    ReportsModule,
    LocationModule,
  ],
  controllers: [SyncController],
  providers: [SyncService, SyncProcessor],
})
export class SyncModule {}
