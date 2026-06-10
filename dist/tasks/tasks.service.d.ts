import { Task, TaskStatus } from '@prisma/client';
import { AuthUser } from '../common/types/request-with-user';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
export declare class TasksService {
    private readonly prisma;
    private readonly realtime;
    constructor(prisma: PrismaService, realtime: RealtimeService);
    create(dto: CreateTaskDto): Promise<Task>;
    findMany(query: QueryTasksDto, user: AuthUser): Promise<{
        items: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            title: string;
            description: string | null;
            status: import(".prisma/client").$Enums.TaskStatus;
            geofenceLat: number | null;
            geofenceLng: number | null;
            geofenceRadius: number | null;
            assignedToId: string;
        }[];
        total: number;
    }>;
    findOneOrThrow(id: string, user: AuthUser): Promise<Task>;
    update(id: string, dto: UpdateTaskDto): Promise<Task>;
    assign(id: string, assignedToId: string): Promise<Task>;
    updateStatus(id: string, status: TaskStatus, user: AuthUser): Promise<Task>;
    remove(id: string): Promise<void>;
    private ensureExists;
}
