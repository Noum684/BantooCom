"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketingModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const ticket_event_entity_1 = require("./entities/ticket-event.entity");
const ticket_entity_1 = require("./entities/ticket.entity");
const ticket_scan_entity_1 = require("./entities/ticket-scan.entity");
const ticketing_service_1 = require("./ticketing.service");
const ticketing_controller_1 = require("./ticketing.controller");
const common_module_1 = require("../common/common.module");
const communication_module_1 = require("../communication/communication.module");
const billing_module_1 = require("../billing/billing.module");
let TicketingModule = class TicketingModule {
};
exports.TicketingModule = TicketingModule;
exports.TicketingModule = TicketingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([ticket_event_entity_1.TicketEvent, ticket_entity_1.Ticket, ticket_scan_entity_1.TicketScan]),
            common_module_1.CommonModule,
            communication_module_1.CommunicationModule,
            billing_module_1.BillingModule,
        ],
        controllers: [ticketing_controller_1.TicketingController],
        providers: [ticketing_service_1.TicketingService],
        exports: [ticketing_service_1.TicketingService],
    })
], TicketingModule);
//# sourceMappingURL=ticketing.module.js.map