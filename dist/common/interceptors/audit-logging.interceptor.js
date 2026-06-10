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
exports.AuditLoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const prisma_service_1 = require("../../prisma/prisma.service");
let AuditLoggingInterceptor = class AuditLoggingInterceptor {
    constructor(prisma) {
        this.prisma = prisma;
    }
    intercept(context, next) {
        if (context.getType() !== 'http') {
            return next.handle();
        }
        const req = context.switchToHttp().getRequest();
        const method = req.method;
        const shouldAudit = !['GET', 'OPTIONS', 'HEAD'].includes(method);
        return next.handle().pipe((0, operators_1.tap)(() => {
            if (!shouldAudit) {
                return;
            }
            const res = context.switchToHttp().getResponse();
            void this.prisma.auditLog
                .create({
                data: {
                    actorId: req.user?.userId ?? null,
                    action: `${method} ${req.route?.path ?? req.url}`,
                    statusCode: res.statusCode ?? 200,
                    metadata: { params: req.params, query: req.query },
                },
            })
                .catch(() => undefined);
        }));
    }
};
exports.AuditLoggingInterceptor = AuditLoggingInterceptor;
exports.AuditLoggingInterceptor = AuditLoggingInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditLoggingInterceptor);
//# sourceMappingURL=audit-logging.interceptor.js.map