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
exports.LocationService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const realtime_service_1 = require("../realtime/realtime.service");
const geofence_service_1 = require("./geofence.service");
let LocationService = class LocationService {
    constructor(prisma, geofence, realtime) {
        this.prisma = prisma;
        this.geofence = geofence;
        this.realtime = realtime;
    }
    async ingest(userId, teamId, dto) {
        const location = await this.prisma.location.create({
            data: {
                userId,
                latitude: dto.latitude,
                longitude: dto.longitude,
                accuracy: dto.accuracy,
                timestamp: dto.timestamp ? new Date(dto.timestamp) : undefined,
            },
        });
        await this.geofence.evaluate({
            userId,
            latitude: dto.latitude,
            longitude: dto.longitude,
            locationId: location.id,
        });
        this.realtime.broadcastLocation({
            userId,
            teamId,
            latitude: location.latitude,
            longitude: location.longitude,
            timestamp: location.timestamp,
        });
        return location;
    }
    async history(query, user) {
        const targetUserId = user.role === client_1.Role.WORKER ? user.userId : query.userId ?? user.userId;
        if (user.role === client_1.Role.WORKER && query.userId && query.userId !== user.userId) {
            throw new common_1.ForbiddenException('Cannot read another user history');
        }
        const where = {
            userId: targetUserId,
            timestamp: {
                gte: query.from ? new Date(query.from) : undefined,
                lte: query.to ? new Date(query.to) : undefined,
            },
        };
        const [items, total] = await this.prisma.$transaction([
            this.prisma.location.findMany({
                where,
                skip: query.skip,
                take: query.limit,
                orderBy: { timestamp: 'desc' },
            }),
            this.prisma.location.count({ where }),
        ]);
        return { items, total };
    }
    nearby(dto) {
        return this.prisma.$queryRaw `
      SELECT DISTINCT ON (l."userId")
             l."userId"        AS "userId",
             u.email           AS email,
             u.name            AS name,
             l.latitude        AS latitude,
             l.longitude       AS longitude,
             l.timestamp       AS timestamp,
             ST_Distance(
               l.geom,
               ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography
             ) AS distance
      FROM "Location" l
      JOIN "User" u ON u.id = l."userId"
      WHERE ST_DWithin(
              l.geom,
              ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography,
              ${dto.radius}
            )
      ORDER BY l."userId", l.timestamp DESC
    `;
    }
    async latestForUser(userId) {
        return this.prisma.location.findFirst({
            where: { userId },
            orderBy: { timestamp: 'desc' },
        });
    }
};
exports.LocationService = LocationService;
exports.LocationService = LocationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        geofence_service_1.GeofenceService,
        realtime_service_1.RealtimeService])
], LocationService);
//# sourceMappingURL=location.service.js.map