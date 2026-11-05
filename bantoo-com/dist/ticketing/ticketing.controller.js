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
exports.TicketingController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const ticketing_service_1 = require("./ticketing.service");
const ticketing_dto_1 = require("./dto/ticketing.dto");
const num = (v) => (v !== undefined && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined);
const uuid = (v) => (v && /^[0-9a-f-]{36}$/i.test(v) ? v : undefined);
let TicketingController = class TicketingController {
    constructor(service) {
        this.service = service;
    }
    listEvents(req, status) {
        return this.service.listEvents(req.user.userId, status);
    }
    createEvent(req, dto) {
        return this.service.createEvent(req.user.userId, dto);
    }
    getEvent(req, id) {
        return this.service.getEvent(req.user.userId, id);
    }
    updateEvent(req, id, dto) {
        return this.service.updateEvent(req.user.userId, id, dto);
    }
    deleteEvent(req, id) {
        return this.service.deleteEvent(req.user.userId, id);
    }
    listTickets(req, eventId, status, q, page, limit) {
        return this.service.listTickets(req.user.userId, {
            eventId: uuid(eventId), status, q: q?.trim() || undefined, page: num(page), limit: num(limit),
        });
    }
    getTicket(req, id) {
        return this.service.getTicket(req.user.userId, id);
    }
    cancelTicket(req, id) {
        return this.service.cancelTicket(req.user.userId, id);
    }
    sendTicket(req, id, dto) {
        return this.service.sendTicket(req.user.userId, id, dto.channel);
    }
    scan(req, dto) {
        return this.service.scan(req.user.userId, dto);
    }
    listScans(req, eventId, result, limit) {
        return this.service.listScans(req.user.userId, { eventId: uuid(eventId), result, limit: num(limit) });
    }
    stats(req, eventId) {
        return this.service.stats(req.user.userId, uuid(eventId));
    }
};
exports.TicketingController = TicketingController;
__decorate([
    (0, common_1.Get)('events'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "listEvents", null);
__decorate([
    (0, common_1.Post)('events'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ticketing_dto_1.CreateEventDto]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "createEvent", null);
__decorate([
    (0, common_1.Get)('events/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "getEvent", null);
__decorate([
    (0, common_1.Patch)('events/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, ticketing_dto_1.UpdateEventDto]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "updateEvent", null);
__decorate([
    (0, common_1.Delete)('events/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "deleteEvent", null);
__decorate([
    (0, common_1.Get)('tickets'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('eventId')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('q')),
    __param(4, (0, common_1.Query)('page')),
    __param(5, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "listTickets", null);
__decorate([
    (0, common_1.Get)('tickets/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "getTicket", null);
__decorate([
    (0, common_1.Patch)('tickets/:id/cancel'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "cancelTicket", null);
__decorate([
    (0, common_1.Post)('tickets/:id/send'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, ticketing_dto_1.SendTicketDto]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "sendTicket", null);
__decorate([
    (0, common_1.Post)('scans'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ticketing_dto_1.ScanDto]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "scan", null);
__decorate([
    (0, common_1.Get)('scans'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('eventId')),
    __param(2, (0, common_1.Query)('result')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "listScans", null);
__decorate([
    (0, common_1.Get)('stats'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('eventId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TicketingController.prototype, "stats", null);
exports.TicketingController = TicketingController = __decorate([
    (0, common_1.Controller)('ticketing'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [ticketing_service_1.TicketingService])
], TicketingController);
//# sourceMappingURL=ticketing.controller.js.map