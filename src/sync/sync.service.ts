import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bullmq';
import { AuthUser } from '../common/types/request-with-user';
import { PrismaService } from '../prisma/prisma.service';
import { SyncBatchDto } from './dto/sync-batch.dto';
import {
  SYNC_BATCH_JOB,
  SYNC_QUEUE,
  SyncBatchJobData,
} from './sync.constants';

@Injectable()
export class SyncService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(SYNC_QUEUE) private readonly queue: Queue<SyncBatchJobData>,
  ) {}

  async enqueueBatch(user: AuthUser, dto: SyncBatchDto) {
    const reports = dto.reports ?? [];
    const locations = dto.locations ?? [];
    const itemCount = reports.length + locations.length;

    const batch = await this.prisma.syncBatch.create({
      data: { userId: user.userId, itemCount },
    });

    await this.queue.add(
      SYNC_BATCH_JOB,
      {
        batchId: batch.id,
        userId: user.userId,
        teamId: user.teamId,
        reports,
        locations,
      },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    );

    return { batchId: batch.id, status: batch.status };
  }

  async getBatch(id: string) {
    const batch = await this.prisma.syncBatch.findUnique({ where: { id } });
    if (!batch) {
      throw new NotFoundException('Sync batch not found');
    }
    return batch;
  }
}
