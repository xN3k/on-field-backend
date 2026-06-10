import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { LocationService } from '../location/location.service';
import { PrismaService } from '../prisma/prisma.service';
import { ReportsService } from '../reports/reports.service';
import { SyncBatchJobData } from './sync.constants';
export declare class SyncProcessor extends WorkerHost {
    private readonly prisma;
    private readonly reports;
    private readonly location;
    private readonly logger;
    constructor(prisma: PrismaService, reports: ReportsService, location: LocationService);
    process(job: Job<SyncBatchJobData>): Promise<void>;
}
