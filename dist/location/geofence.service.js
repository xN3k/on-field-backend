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
var GeofenceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeofenceService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const realtime_service_1 = require("../realtime/realtime.service");
let GeofenceService = GeofenceService_1 = class GeofenceService {
    constructor(prisma, realtime) {
        this.prisma = prisma;
        this.realtime = realtime;
        this.logger = new common_1.Logger(GeofenceService_1.name);
    }
    async evaluate(params) {
        const { userId, latitude, longitude, locationId } = params;
        const candidates = await this.prisma.$queryRaw `
      SELECT t.id,
             ST_DWithin(
               t."geofenceGeom",
               ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
               t."geofenceRadius"
             ) AS inside
      FROM "Task" t
      WHERE t."assignedToId" = ${userId}
        AND t.status <> 'COMPLETED'
        AND t."geofenceGeom" IS NOT NULL
        AND t."geofenceRadius" IS NOT NULL
    `;
        for (const candidate of candidates) {
            await this.recordTransition(userId, candidate, locationId);
        }
    }
    async recordTransition(userId, candidate, locationId) {
        const last = await this.prisma.geofenceEvent.findFirst({
            where: { userId, taskId: candidate.id },
            orderBy: { createdAt: 'desc' },
        });
        const wasInside = last?.type === client_1.GeofenceEventType.ENTER;
        if (candidate.inside === wasInside) {
            return;
        }
        const type = candidate.inside
            ? client_1.GeofenceEventType.ENTER
            : client_1.GeofenceEventType.EXIT;
        const event = await this.prisma.geofenceEvent.create({
            data: { userId, taskId: candidate.id, type, locationId },
        });
        this.logger.log(`Geofence ${type} user=${userId} task=${candidate.id}`);
        this.realtime.emitGeofence({
            userId,
            taskId: candidate.id,
            type,
            timestamp: event.createdAt,
        });
    }
};
exports.GeofenceService = GeofenceService;
exports.GeofenceService = GeofenceService = GeofenceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        realtime_service_1.RealtimeService])
], GeofenceService);
//# sourceMappingURL=geofence.service.js.map