"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const realtime_service_1 = require("../realtime/realtime.service");
const tasks_constants_1 = require("./tasks.constants");
let TasksService = class TasksService {
    constructor(prisma, realtime) {
        this.prisma = prisma;
        this.realtime = realtime;
    }
    create(dto) {
        return this.prisma.task.create({ data: dto });
    }
    async findMany(query, user) {
        const where = {};
        if (query.status) {
            where.status = query.status;
        }
        if (user.role === client_1.Role.WORKER) {
            where.assignedToId = user.userId;
        }
        else if (query.assignedToId) {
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
    async findOneOrThrow(id, user) {
        const task = await this.prisma.task.findUnique({ where: { id } });
        if (!task) {
            throw new common_1.NotFoundException('Task not found');
        }
        if (user.role === client_1.Role.WORKER && task.assignedToId !== user.userId) {
            throw new common_1.ForbiddenException('Not your task');
        }
        return task;
    }
    async update(id, dto) {
        await this.ensureExists(id);
        return this.prisma.task.update({ where: { id }, data: dto });
    }
    async assign(id, assignedToId) {
        await this.ensureExists(id);
        return this.prisma.task.update({ where: { id }, data: { assignedToId } });
    }
    async updateStatus(id, status, user) {
        const task = await this.findOneOrThrow(id, user);
        if (!(0, tasks_constants_1.canTransition)(task.status, status)) {
            throw new common_1.ConflictException(`Cannot transition task from ${task.status} to ${status}`);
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
    async remove(id) {
        await this.ensureExists(id);
        await this.prisma.task.delete({ where: { id } });
    }
    async ensureExists(id) {
        const exists = await this.prisma.task.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!exists) {
            throw new common_1.NotFoundException('Task not found');
        }
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        realtime_service_1.RealtimeService])
], TasksService);
//# sourceMappingURL=tasks.service.js.map