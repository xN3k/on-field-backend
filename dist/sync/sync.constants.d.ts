import { CreateLocationDto } from '../location/dto/create-location.dto';
import { CreateReportDto } from '../reports/dto/create-report.dto';
export declare const SYNC_QUEUE = "sync-queue";
export declare const SYNC_BATCH_JOB = "process-batch";
export interface SyncBatchJobData {
    batchId: string;
    userId: string;
    teamId: string | null;
    reports: CreateReportDto[];
    locations: CreateLocationDto[];
}
