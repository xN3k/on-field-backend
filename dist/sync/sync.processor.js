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
var SyncProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const location_service_1 = require("../location/location.service");
const prisma_service_1 = require("../prisma/prisma.service");
const reports_service_1 = require("../reports/reports.service");
const sync_constants_1 = require("./sync.constants");
let SyncProcessor = SyncProcessor_1 = class SyncProcessor extends bullmq_1.WorkerHost {
    constructor(prisma, reports, location) {
        super();
        this.prisma = prisma;
        this.reports = reports;
        this.location = location;
        this.logger = new common_1.Logger(SyncProcessor_1.name);
    }
    async process(job) {
        const { batchId, userId, teamId, reports, locations } = job.data;
        await this.prisma.syncBatch.update({
            where: { id: batchId },
            data: { status: client_1.SyncBatchStatus.PROCESSING },
        });
        let processed = 0;
        let failed = 0;
        for (const report of reports) {
            try {
                await this.reports.create(userId, report, client_1.SyncStatus.SYNCED);
                processed++;
            }
            catch (err) {
                failed++;
                this.logger.warn(`Report sync failed (key=${report.idempotencyKey}): ${err.message}`);
            }
        }
        for (const ping of locations) {
            try {
                await this.location.ingest(userId, teamId, ping);
                processed++;
            }
            catch (err) {
                failed++;
                this.logger.warn(`Location sync failed: ${err.message}`);
            }
        }
        await this.prisma.syncBatch.update({
            where: { id: batchId },
            data: {
                status: failed === 0 ? client_1.SyncBatchStatus.COMPLETED : client_1.SyncBatchStatus.FAILED,
                processedCount: processed,
                failedCount: failed,
                error: failed > 0 ? `${failed} item(s) failed` : null,
            },
        });
        this.logger.log(`Batch ${batchId} done: processed=${processed} failed=${failed}`);
    }
};
exports.SyncProcessor = SyncProcessor;
exports.SyncProcessor = SyncProcessor = SyncProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(sync_constants_1.SYNC_QUEUE),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        reports_service_1.ReportsService,
        location_service_1.LocationService])
], SyncProcessor);
//# sourceMappingURL=sync.processor.js.map