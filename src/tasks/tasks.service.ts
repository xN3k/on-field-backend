import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, Task, TaskStatus } from '@prisma/client';
import { AuthUser } from '../common/types/request-with-user';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { canTransition } from './tasks.constants';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
  ) {}

  create(dto: CreateTaskDto): Promise<Task> {
    return this.prisma.task.create({ data: dto });
  }

  async findMany(query: QueryTasksDto, user: AuthUser) {
    const where: Prisma.TaskWhereInput = {};
    if (query.status) {
      where.status = query.status;
    }
    // Workers only ever see their own tasks regardless of filter.
    if (user.role === Role.WORKER) {
      where.assignedToId = user.userId;
    } else if (query.assignedToId) {
      where.assignedToId = query.assignedToId;
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.task.count({ where }),
    ]);
    return { items, total };
  }

  async findOneOrThrow(id: string, user: AuthUser): Promise<Task> {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    if (user.role === Role.WORKER && task.assignedToId !== user.userId) {
      throw new ForbiddenException('Not your task');
    }
    return task;
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    await this.ensureExists(id);
    return this.prisma.task.update({ where: { id }, data: dto });
  }

  async assign(id: string, assignedToId: string): Promise<Task> {
    await this.ensureExists(id);
    return this.prisma.task.update({ where: { id }, data: { assignedToId } });
  }

  async updateStatus(
    id: string,
    status: TaskStatus,
    user: AuthUser,
  ): Promise<Task> {
    const task = await this.findOneOrThrow(id, user);
    if (!canTransition(task.status, status)) {
      throw new ConflictException(
        `Cannot transition task from ${task.status} to ${status}`,
      );
    }
    const updated = await this.prisma.task.update({
      where: { id },
      data: { status },
    });
    this.realtime.emitTaskStatus({
      taskId: updated.id,
      assignedToId: updated.assignedToId,
      status: updated.status,
    });
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.prisma.task.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.task.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('Task not found');
    }
  }
}
