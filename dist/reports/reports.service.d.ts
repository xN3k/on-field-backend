import { Prisma, Report, SyncStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { QueryReportsDto } from './dto/query-reports.dto';
export interface CreateReportResult {
    report: Report;
    created: boolean;
}
export declare class ReportsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: string, dto: CreateReportDto, syncStatus?: SyncStatus): Promise<CreateReportResult>;
    findMany(query: QueryReportsDto): Promise<{
        items: {
            userId: string;
            id: string;
            createdAt: Date;
            payload: Prisma.JsonValue;
            syncStatus: import(".prisma/client").$Enums.SyncStatus;
            idempotencyKey: string;
            taskId: string;
        }[];
        total: number;
    }>;
    findOneOrThrow(id: string): Promise<Report>;
}
