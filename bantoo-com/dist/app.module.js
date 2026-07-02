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
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const env_validation_1 = require("./config/env.validation");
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
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                validationSchema: env_validation_1.validationSchema,
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: async (config) => ({
                    type: 'postgres',
                    host: config.get('DB_HOST'),
                    port: Number(config.get('DB_PORT') || 5432),
                    username: config.get('DB_USERNAME'),
                    password: config.get('DB_PASSWORD'),
                    database: config.get('DB_NAME'),
                    autoLoadEntities: true,
                    synchronize: true,
                    logging: true,
                }),
            }),
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            user_module_1.UserModule,
            contact_module_1.ContactModule,
            compagn_module_1.CompagnModule,
            message_module_1.MessageModule,
            templates_module_1.TemplatesModule,
            providers_module_1.ProvidersModule,
            group_module_1.GroupModule,
            group_contact_module_1.GroupContactModule,
            role_module_1.RoleModule,
            permission_module_1.PermissionModule
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map