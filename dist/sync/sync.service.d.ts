import { Queue } from 'bullmq';
import { AuthUser } from '../common/types/request-with-user';
import { PrismaService } from '../prisma/prisma.service';
import { SyncBatchDto } from './dto/sync-batch.dto';
import { SyncBatchJobData } from './sync.constants';
export declare class SyncService {
    private readonly prisma;
    private readonly queue;
    constructor(prisma: PrismaService, queue: Queue<SyncBatchJobData>);
    enqueueBatch(user: AuthUser, dto: SyncBatchDto): Promise<{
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
