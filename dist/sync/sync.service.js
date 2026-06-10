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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncService = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const bullmq_2 = require("bullmq");
const prisma_service_1 = require("../prisma/prisma.service");
const sync_constants_1 = require("./sync.constants");
let SyncService = class SyncService {
    constructor(prisma, queue) {
        this.prisma = prisma;
        this.queue = queue;
    }
    async enqueueBatch(user, dto) {
        const reports = dto.reports ?? [];
        const locations = dto.locations ?? [];
        const itemCount = reports.length + locations.length;
        const batch = await this.prisma.syncBatch.create({
            data: { userId: user.userId, itemCount },
        });
        await this.queue.add(sync_constants_1.SYNC_BATCH_JOB, {
            batchId: batch.id,
            userId: user.userId,
            teamId: user.teamId,
            reports,
            locations,
        }, {
            attempts: 3,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: 1000,
            removeOnFail: 5000,
        });
        return { batchId: batch.id, status: batch.status };
    }
    async getBatch(id) {
        const batch = await this.prisma.syncBatch.findUnique({ where: { id } });
        if (!batch) {
            throw new common_1.NotFoundException('Sync batch not found');
        }
        return batch;
    }
};
exports.SyncService = SyncService;
exports.SyncService = SyncService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, bullmq_1.InjectQueue)(sync_constants_1.SYNC_QUEUE)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        bullmq_2.Queue])
], SyncService);
//# sourceMappingURL=sync.service.js.map