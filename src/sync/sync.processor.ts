import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { SyncBatchStatus, SyncStatus } from '@prisma/client';
import { Job } from 'bullmq';
import { LocationService } from '../location/location.service';
import { PrismaService } from '../prisma/prisma.service';
import { ReportsService } from '../reports/reports.service';
import { SYNC_QUEUE, SyncBatchJobData } from './sync.constants';

/** Processes an offline sync batch: upserts reports + ingests buffered pings. */
@Processor(SYNC_QUEUE)
export class SyncProcessor extends WorkerHost {
  private readonly logger = new Logger(SyncProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly reports: ReportsService,
    private readonly location: LocationService,
  ) {
    super();
  }

  async process(job: Job<SyncBatchJobData>): Promise<void> {
    const { batchId, userId, teamId, reports, locations } = job.data;

    await this.prisma.syncBatch.update({
      where: { id: batchId },
      data: { status: SyncBatchStatus.PROCESSING },
    });

    let processed = 0;
    let failed = 0;

    for (const report of reports) {
      try {
        await this.reports.create(userId, report, SyncStatus.SYNCED);
        processed++;
      } catch (err) {
        failed++;
        this.logger.warn(
          `Report sync failed (key=${report.idempotencyKey}): ${(err as Error).message}`,
        );
      }
    }

    for (const ping of locations) {
      try {
        await this.location.ingest(userId, teamId, ping);
        processed++;
      } catch (err) {
        failed++;
        this.logger.warn(`Location sync failed: ${(err as Error).message}`);
      }
    }

    await this.prisma.syncBatch.update({
      where: { id: batchId },
      data: {
        status:
          failed === 0 ? SyncBatchStatus.COMPLETED : SyncBatchStatus.FAILED,
        processedCount: processed,
        failedCount: failed,
        error: failed > 0 ? `${failed} item(s) failed` : null,
      },
    });

    this.logger.log(
      `Batch ${batchId} done: processed=${processed} failed=${failed}`,
    );
  }
}
