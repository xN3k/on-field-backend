import { TaskStatus } from '@prisma/client';
import { canTransition } from './tasks.constants';

describe('task status transitions', () => {
  it('allows PENDING -> IN_PROGRESS', () => {
    expect(canTransition(TaskStatus.PENDING, TaskStatus.IN_PROGRESS)).toBe(true);
  });

  it('allows IN_PROGRESS -> COMPLETED', () => {
    expect(canTransition(TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED)).toBe(
      true,
    );
  });

  it('allows IN_PROGRESS -> PENDING (reopen)', () => {
    expect(canTransition(TaskStatus.IN_PROGRESS, TaskStatus.PENDING)).toBe(true);
  });

  it('rejects PENDING -> COMPLETED', () => {
    expect(canTransition(TaskStatus.PENDING, TaskStatus.COMPLETED)).toBe(false);
  });

  it('rejects any transition out of COMPLETED', () => {
    expect(canTransition(TaskStatus.COMPLETED, TaskStatus.PENDING)).toBe(false);
    expect(canTransition(TaskStatus.COMPLETED, TaskStatus.IN_PROGRESS)).toBe(
      false,
    );
  });

  it('treats same-status as a no-op (allowed)', () => {
    expect(canTransition(TaskStatus.COMPLETED, TaskStatus.COMPLETED)).toBe(true);
  });
});
