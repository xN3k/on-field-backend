import { AuthUser } from '../common/types/request-with-user';
import { SyncBatchDto } from './dto/sync-batch.dto';
import { SyncService } from './sync.service';
export declare class SyncController {
    private readonly syncService;
    constructor(syncService: SyncService);
    enqueue(user: AuthUser, dto: SyncBatchDto): Promise<{
        batchId: string;
        status: import(".prisma/client").$Enums.SyncBatchStatus;
    }>;
    getBatch(id: string): Promise<{
        userId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        error: string | null;
        status: import(".prisma/client").$Enums.SyncBatchStatus;
        itemCount: number;
        processedCount: number;
        failedCount: number;
    }>;
}
