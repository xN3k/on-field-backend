import { AuthUser } from '../common/types/request-with-user';
import { CreateLocationDto } from './dto/create-location.dto';
import { NearbyDto } from './dto/nearby.dto';
import { QueryHistoryDto } from './dto/query-history.dto';
import { LocationService } from './location.service';
export declare class LocationController {
    private readonly locationService;
    constructor(locationService: LocationService);
    ingest(user: AuthUser, dto: CreateLocationDto): Promise<{
        userId: string;
        id: string;
        latitude: number;
        longitude: number;
        accuracy: number | null;
        timestamp: Date;
    }>;
    history(query: QueryHistoryDto, user: AuthUser): Promise<{
        data: {
            userId: string;
            id: string;
            latitude: number;
            longitude: number;
            accuracy: number | null;
            timestamp: Date;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    nearby(dto: NearbyDto): Promise<import("./location.service").NearbyRow[]>;
    latest(userId: string): Promise<{
        userId: string;
        id: string;
        latitude: number;
        longitude: number;
        accuracy: number | null;
        timestamp: Date;
    } | null>;
}
