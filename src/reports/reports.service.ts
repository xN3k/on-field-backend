import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Report, SyncStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { QueryReportsDto } from './dto/query-reports.dto';

export interface CreateReportResult {
  report: Report;
  created: boolean;
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Idempotent create. If a report with the same idempotencyKey exists, return
   * it (created=false) instead of inserting a duplicate.
   */
  async create(
    userId: string,
    dto: CreateReportDto,
    syncStatus: SyncStatus = SyncStatus.SYNCED,
  ): Promise<CreateReportResult> {
    const idempotencyKey = dto.idempotencyKey ?? uuidv4();

    const existing = await this.prisma.report.findUnique({
      where: { idempotencyKey },
    });
    if (existing) {
      return { report: existing, created: false };
    }

    try {
      const report = await this.prisma.report.create({
        data: {
          taskId: dto.taskId,
          userId,
          payload: dto.payload as Prisma.InputJsonValue,
          idempotencyKey,
          syncStatus,
        },
      });
      return { report, created: true };
    } catch (err) {
      // Race: another request inserted the same key between check and write.
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        const report = await this.prisma.report.findUniqueOrThrow({
          where: { idempotencyKey },
        });
        return { report, created: false };
      }
      throw err;
    }
  }

  async findMany(query: QueryReportsDto) {
    const where: Prisma.ReportWhereInput = {};
    if (query.taskId) where.taskId = query.taskId;
    if (query.userId) where.userId = query.userId;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.report.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.report.count({ where }),
    ]);
    return { items, total };
  }

  async findOneOrThrow(id: string): Promise<Report> {
    const report = await this.prisma.report.findUnique({ where: { id } });
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    return report;
  }
}
