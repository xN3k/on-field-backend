import { TaskStatus } from '@prisma/client';
export declare const ALLOWED_TRANSITIONS: Record<TaskStatus, TaskStatus[]>;
export declare function canTransition(from: TaskStatus, to: TaskStatus): boolean;
