import { ForbiddenException, Injectable } from '@nestjs/common';
import { Location, Role } from '@prisma/client';
import { AuthUser } from '../common/types/request-with-user';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { NearbyDto } from './dto/nearby.dto';
import { QueryHistoryDto } from './dto/query-history.dto';
import { GeofenceService } from './geofence.service';

export interface NearbyRow {
  userId: string;
  email: string;
  name: string | null;
  latitude: number;
  longitude: number;
  timestamp: Date;
  distance: number;
}

@Injectable()
export class LocationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly geofence: GeofenceService,
    private readonly realtime: RealtimeService,
  ) {}

  /** Ingest a single ping (geom maintained by DB trigger), run geofence + broadcast. */
  async ingest(
    userId: string,
    teamId: string | null,
    dto: CreateLocationDto,
  ): Promise<Location> {
    const location = await this.prisma.location.create({
      data: {
        userId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        accuracy: dto.accuracy,
        timestamp: dto.timestamp ? new Date(dto.timestamp) : undefined,
      },
    });

    await this.geofence.evaluate({
      userId,
      latitude: dto.latitude,
      longitude: dto.longitude,
      locationId: location.id,
    });

    this.realtime.broadcastLocation({
      userId,
      teamId,
      latitude: location.latitude,
      longitude: location.longitude,
      timestamp: location.timestamp,
    });

    return location;
  }

  async history(query: QueryHistoryDto, user: AuthUser) {
    // Workers can only read their own history.
    const targetUserId =
      user.role === Role.WORKER ? user.userId : query.userId ?? user.userId;
    if (user.role === Role.WORKER && query.userId && query.userId !== user.userId) {
      throw new ForbiddenException('Cannot read another user history');
    }

    const where = {
      userId: targetUserId,
      timestamp: {
        gte: query.from ? new Date(query.from) : undefined,
        lte: query.to ? new Date(query.to) : undefined,
      },
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.location.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { timestamp: 'desc' },
      }),
      this.prisma.location.count({ where }),
    ]);
    return { items, total };
  }

  /** Latest position per user within `radius` meters of a point (PostGIS). */
  nearby(dto: NearbyDto): Promise<NearbyRow[]> {
    return this.prisma.$queryRaw<NearbyRow[]>`
      SELECT DISTINCT ON (l."userId")
             l."userId"        AS "userId",
             u.email           AS email,
             u.name            AS name,
             l.latitude        AS latitude,
             l.longitude       AS longitude,
             l.timestamp       AS timestamp,
             ST_Distance(
               l.geom,
               ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography
             ) AS distance
      FROM "Location" l
      JOIN "User" u ON u.id = l."userId"
      WHERE ST_DWithin(
              l.geom,
              ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography,
              ${dto.radius}
            )
      ORDER BY l."userId", l.timestamp DESC
    `;
  }

  async latestForUser(userId: string): Promise<Location | null> {
    return this.prisma.location.findFirst({
      where: { userId },
      orderBy: { timestamp: 'desc' },
    });
  }
}
