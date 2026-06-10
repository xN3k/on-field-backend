import { Injectable, Logger } from '@nestjs/common';
import { GeofenceEventType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';

interface GeofenceCandidate {
  id: string;
  inside: boolean;
}

/**
 * Detects geofence enter/exit for a user's new location ping against their
 * active geofenced tasks, using PostGIS ST_DWithin.
 */
@Injectable()
export class GeofenceService {
  private readonly logger = new Logger(GeofenceService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
  ) {}

  async evaluate(params: {
    userId: string;
    latitude: number;
    longitude: number;
    locationId: string;
  }): Promise<void> {
    const { userId, latitude, longitude, locationId } = params;

    // For each active geofenced task assigned to the user, determine whether
    // the new point falls within the task's geofence radius.
    const candidates = await this.prisma.$queryRaw<GeofenceCandidate[]>`
      SELECT t.id,
             ST_DWithin(
               t."geofenceGeom",
               ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
               t."geofenceRadius"
             ) AS inside
      FROM "Task" t
      WHERE t."assignedToId" = ${userId}
        AND t.status <> 'COMPLETED'
        AND t."geofenceGeom" IS NOT NULL
        AND t."geofenceRadius" IS NOT NULL
    `;

    for (const candidate of candidates) {
      await this.recordTransition(userId, candidate, locationId);
    }
  }

  private async recordTransition(
    userId: string,
    candidate: GeofenceCandidate,
    locationId: string,
  ) {
    const last = await this.prisma.geofenceEvent.findFirst({
      where: { userId, taskId: candidate.id },
      orderBy: { createdAt: 'desc' },
    });

    const wasInside = last?.type === GeofenceEventType.ENTER;
    if (candidate.inside === wasInside) {
      return; // No state change.
    }

    const type = candidate.inside
      ? GeofenceEventType.ENTER
      : GeofenceEventType.EXIT;

    const event = await this.prisma.geofenceEvent.create({
      data: { userId, taskId: candidate.id, type, locationId },
    });

    this.logger.log(`Geofence ${type} user=${userId} task=${candidate.id}`);
    this.realtime.emitGeofence({
      userId,
      taskId: candidate.id,
      type,
      timestamp: event.createdAt,
    });
  }
}
