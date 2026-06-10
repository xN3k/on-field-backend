import { CreateReportDto } from './dto/create-report.dto';
import { QueryReportsDto } from './dto/query-reports.dto';
import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    create(userId: string, dto: CreateReportDto, headerKey?: string): Promise<{
        userId: string;
        id: string;
        createdAt: Date;
        payload: import("@prisma/client/runtime/library").JsonValue;
        syncStatus: import(".prisma/client").$Enums.SyncStatus;
        idempotencyKey: string;
        taskId: string;
    }>;
    findMany(query: QueryReportsDto): Promise<{
        data: {
            userId: string;
            id: string;
            createdAt: Date;
            payload: import("@prisma/client/runtime/library").JsonValue;
            syncStatus: import(".prisma/client").$Enums.SyncStatus;
            idempotencyKey: string;
            taskId: string;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        userId: string;
        id: string;
        createdAt: Date;
        payload: import("@prisma/client/runtime/library").JsonValue;
        syncStatus: import(".prisma/client").$Enums.SyncStatus;
        idempotencyKey: string;
        taskId: string;
    }>;
}
