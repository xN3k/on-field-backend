import { RealtimeGateway } from './realtime.gateway';
export declare class RealtimeService {
    private readonly gateway;
    constructor(gateway: RealtimeGateway);
    broadcastLocation(payload: {
        userId: string;
        teamId: string | null;
        latitude: number;
        longitude: number;
        timestamp: Date;
    }): void;
    emitTaskStatus(payload: {
        taskId: string;
        assignedToId: string;
        status: string;
    }): void;
    emitGeofence(payload: {
        userId: string;
        taskId: string;
        type: 'ENTER' | 'EXIT';
        timestamp: Date;
    }): void;
}
