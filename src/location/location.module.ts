import { Module } from '@nestjs/common';
import { RealtimeModule } from '../realtime/realtime.module';
import { GeofenceService } from './geofence.service';
import { LocationController } from './location.controller';
import { LocationService } from './location.service';

@Module({
  imports: [RealtimeModule],
  controllers: [LocationController],
  providers: [LocationService, GeofenceService],
  exports: [LocationService],
})
export class LocationModule {}
