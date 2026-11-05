"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const axios_1 = require("@nestjs/axios");
const merchant_entity_1 = require("./entities/merchant.entity");
const payment_entity_1 = require("./entities/payment.entity");
const commission_entity_1 = require("./entities/commission.entity");
const refund_entity_1 = require("./entities/refund.entity");
const ticket_entity_1 = require("../ticketing/entities/ticket.entity");
const ticket_event_entity_1 = require("../ticketing/entities/ticket-event.entity");
const company_entity_1 = require("../company/entities/company.entity");
const transactions_service_1 = require("./transactions.service");
const online_sales_service_1 = require("./online-sales.service");
const transactions_controller_1 = require("./transactions.controller");
const public_controller_1 = require("./public.controller");
const rate_limit_guard_1 = require("./rate-limit.guard");
const common_module_1 = require("../common/common.module");
const communication_module_1 = require("../communication/communication.module");
const billing_module_1 = require("../billing/billing.module");
const mail_module_1 = require("../mail/mail.module");
let TransactionsModule = class TransactionsModule {
};
exports.TransactionsModule = TransactionsModule;
exports.TransactionsModule = TransactionsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([merchant_entity_1.Merchant, payment_entity_1.Payment, commission_entity_1.Commission, refund_entity_1.Refund, ticket_entity_1.Ticket, ticket_event_entity_1.TicketEvent, company_entity_1.Company]),
            axios_1.HttpModule,
            common_module_1.CommonModule,
            communication_module_1.CommunicationModule,
            billing_module_1.BillingModule,
            mail_module_1.MailModule,
        ],
        controllers: [transactions_controller_1.TransactionsController, public_controller_1.PublicController],
        providers: [transactions_service_1.TransactionsService, online_sales_service_1.OnlineSalesService, rate_limit_guard_1.RateLimitGuard],
    })
], TransactionsModule);
//# sourceMappingURL=transactions.module.js.map