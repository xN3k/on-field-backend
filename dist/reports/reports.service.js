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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const uuid_1 = require("uuid");
const prisma_service_1 = require("../prisma/prisma.service");
let ReportsService = class ReportsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto, syncStatus = client_1.SyncStatus.SYNCED) {
        const idempotencyKey = dto.idempotencyKey ?? (0, uuid_1.v4)();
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
                    payload: dto.payload,
                    idempotencyKey,
                    syncStatus,
                },
            });
            return { report, created: true };
        }
        catch (err) {
            if (err instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                err.code === 'P2002') {
                const report = await this.prisma.report.findUniqueOrThrow({
                    where: { idempotencyKey },
                });
                return { report, created: false };
            }
            throw err;
        }
    }
    async findMany(query) {
        const where = {};
        if (query.taskId)
            where.taskId = query.taskId;
        if (query.userId)
            where.userId = query.userId;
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
    async findOneOrThrow(id) {
        const report = await this.prisma.report.findUnique({ where: { id } });
        if (!report) {
            throw new common_1.NotFoundException('Report not found');
        }
        return report;
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map