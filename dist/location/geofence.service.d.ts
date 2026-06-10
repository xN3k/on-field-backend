import { PrismaService } from '../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
export declare class GeofenceService {
    private readonly prisma;
    private readonly realtime;
    private readonly logger;
    constructor(prisma: PrismaService, realtime: RealtimeService);
    evaluate(params: {
        userId: string;
        latitude: number;
        longitude: number;
        locationId: string;
    }): Promise<void>;
    private recordTransition;
}
