import { SyncStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ReportsService } from './reports.service';

describe('ReportsService idempotency', () => {
  let prisma: {
    report: {
      findUnique: jest.Mock;
      create: jest.Mock;
      findUniqueOrThrow: jest.Mock;
    };
  };
  let service: ReportsService;

  beforeEach(() => {
    prisma = {
      report: {
        findUnique: jest.fn(),
        create: jest.fn(),
        findUniqueOrThrow: jest.fn(),
      },
    };
    service = new ReportsService(prisma as unknown as PrismaService);
  });

  it('returns existing report (created=false) when key already used', async () => {
    const existing = { id: 'r1', idempotencyKey: 'k1' };
    prisma.report.findUnique.mockResolvedValue(existing);

    const result = await service.create('u1', {
      taskId: 't1',
      payload: {},
      idempotencyKey: 'k1',
    });

    expect(result.created).toBe(false);
    expect(result.report).toBe(existing);
    expect(prisma.report.create).not.toHaveBeenCalled();
  });

  it('creates a new report (created=true) for a fresh key', async () => {
    prisma.report.findUnique.mockResolvedValue(null);
    prisma.report.create.mockResolvedValue({ id: 'r2', idempotencyKey: 'k2' });

    const result = await service.create(
      'u1',
      { taskId: 't1', payload: { ok: true }, idempotencyKey: 'k2' },
      SyncStatus.SYNCED,
    );

    expect(result.created).toBe(true);
    expect(result.report.id).toBe('r2');
    expect(prisma.report.create).toHaveBeenCalledTimes(1);
  });
});
