"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("./auth/auth.module");
const user_module_1 = require("./auth/user/user.module");
const contact_module_1 = require("./contact/contact.module");
const compagn_module_1 = require("./compagn/compagn.module");
const message_module_1 = require("./message/message.module");
const templates_module_1 = require("./templates/templates.module");
const providers_module_1 = require("./providers/providers.module");
const group_module_1 = require("./group/group.module");
const group_contact_module_1 = require("./group-contact/group-contact.module");
const role_module_1 = require("./auth/roles/role.module");
const permission_module_1 = require("./auth/permissions/permission.module");
const admin_module_1 = require("./auth/admin/admin.module");
const settings_module_1 = require("./settings/settings.module");
const roles_module_1 = require("./roles/roles.module");
const communication_module_1 = require("./communication/communication.module");
const billing_module_1 = require("./billing/billing.module");
const audit_module_1 = require("./audit/audit.module");
const mail_module_1 = require("./mail/mail.module");
const company_module_1 = require("./company/company.module");
const legal_module_1 = require("./legal/legal.module");
const ticketing_module_1 = require("./ticketing/ticketing.module");
const transactions_module_1 = require("./transactions/transactions.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: async (config) => {
                    const databaseUrl = config.get('DATABASE_URL');
                    if (databaseUrl) {
                        return {
                            type: 'postgres',
                            url: databaseUrl,
                            ssl: { rejectUnauthorized: config.get('DB_SSL_STRICT') === 'true' },
                            autoLoadEntities: true,
                            synchronize: config.get('DB_SYNCHRONIZE') !== 'false',
                        };
                    }
                    return {
                        type: 'postgres',
                        host: config.get('DB_HOST'),
                        port: Number(config.get('DB_PORT') || 5432),
                        username: config.get('DB_USERNAME'),
                        password: config.get('DB_PASSWORD'),
                        database: config.get('DB_NAME'),
                        autoLoadEntities: true,
                        synchronize: config.get('DB_SYNCHRONIZE') !== 'false',
                    };
                },
            }),
            throttler_1.ThrottlerModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    throttlers: [{ ttl: 60_000, limit: Number(config.get('THROTTLE_LIMIT') ?? 200) }],
                    skipIf: () => config.get('THROTTLE_DISABLED') === 'true',
                }),
            }),
            audit_module_1.AuditModule,
            legal_module_1.LegalModule,
            ticketing_module_1.TicketingModule,
            transactions_module_1.TransactionsModule,
            auth_module_1.AuthModule,
            user_module_1.UserModule,
            role_module_1.RoleModule,
            permission_module_1.PermissionModule,
            admin_module_1.AdminModule,
            mail_module_1.MailModule,
            contact_module_1.ContactModule, compagn_module_1.CompagnModule, message_module_1.MessageModule, templates_module_1.TemplatesModule,
            group_module_1.GroupModule, group_contact_module_1.GroupContactModule, company_module_1.CompanyModule,
            communication_module_1.CommunicationModule,
            providers_module_1.ProvidersModule, roles_module_1.RolesModule, settings_module_1.SettingsModule, billing_module_1.BillingModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService, { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard }],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map