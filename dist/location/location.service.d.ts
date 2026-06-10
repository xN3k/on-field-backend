import { Location } from '@prisma/client';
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
export declare class LocationService {
    private readonly prisma;
    private readonly geofence;
    private readonly realtime;
    constructor(prisma: PrismaService, geofence: GeofenceService, realtime: RealtimeService);
    ingest(userId: string, teamId: string | null, dto: CreateLocationDto): Promise<Location>;
    history(query: QueryHistoryDto, user: AuthUser): Promise<{
        items: {
            userId: string;
            id: string;
            latitude: number;
            longitude: number;
            accuracy: number | null;
            timestamp: Date;
        }[];
        total: number;
    }>;
    nearby(dto: NearbyDto): Promise<NearbyRow[]>;
    latestForUser(userId: string): Promise<Location | null>;
}
