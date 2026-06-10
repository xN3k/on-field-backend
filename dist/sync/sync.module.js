"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncModule = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const location_module_1 = require("../location/location.module");
const reports_module_1 = require("../reports/reports.module");
const sync_constants_1 = require("./sync.constants");
const sync_controller_1 = require("./sync.controller");
const sync_processor_1 = require("./sync.processor");
const sync_service_1 = require("./sync.service");
let SyncModule = class SyncModule {
};
exports.SyncModule = SyncModule;
exports.SyncModule = SyncModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.registerQueue({ name: sync_constants_1.SYNC_QUEUE }),
            reports_module_1.ReportsModule,
            location_module_1.LocationModule,
        ],
        controllers: [sync_controller_1.SyncController],
        providers: [sync_service_1.SyncService, sync_processor_1.SyncProcessor],
    })
], SyncModule);
//# sourceMappingURL=sync.module.js.map