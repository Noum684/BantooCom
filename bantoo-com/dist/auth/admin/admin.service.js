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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../user/entities/user.entity");
const compagn_entity_1 = require("../../compagn/entities/compagn.entity");
const message_entity_1 = require("../../message/entities/message.entity");
const contact_entity_1 = require("../../contact/entities/contact.entity");
const templates_entity_1 = require("../../templates/entities/templates.entity");
let AdminService = class AdminService {
    constructor(userRepo, campagnRepo, messageRepo, contactRepo, templateRepo) {
        this.userRepo = userRepo;
        this.campagnRepo = campagnRepo;
        this.messageRepo = messageRepo;
        this.contactRepo = contactRepo;
        this.templateRepo = templateRepo;
    }
    async getStats() {
        const [users, campagns, messages, contacts, templates] = await Promise.all([
            this.userRepo.count(),
            this.campagnRepo.count(),
            this.messageRepo.count(),
            this.contactRepo.count(),
            this.templateRepo.count(),
        ]);
        const messagesSent = await this.messageRepo.count({ where: { status: 'sent' } });
        const messagesPending = await this.messageRepo.count({ where: { status: 'pending' } });
        const messagesFailed = await this.messageRepo.count({ where: { status: 'failed' } });
        const campagnsSent = await this.campagnRepo.count({ where: { status: 'sent' } });
        const campagnsDraft = await this.campagnRepo.count({ where: { status: 'draft' } });
        const campagnsScheduled = await this.campagnRepo.count({ where: { status: 'scheduled' } });
        return {
            users,
            campagns,
            messages,
            contacts,
            templates,
            messagesSent,
            messagesPending,
            messagesFailed,
            campagnsSent,
            campagnsDraft,
            campagnsScheduled,
        };
    }
    ;
    async getUserStats(userId) {
        const [campagns, messages, contacts, templates] = await Promise.all([
            this.campagnRepo.count({ where: { user: { id: userId } } }),
            this.messageRepo.count({ where: { campagn: { user: { id: userId } } } }),
            this.contactRepo.count({ where: { user: { id: userId } } }),
            this.templateRepo.count({ where: { user: { id: userId } } }),
        ]);
        const messagesSent = await this.messageRepo.count({
            where: { campagn: { user: { id: userId } }, status: 'sent' },
        });
        const messagesPending = await this.messageRepo.count({
            where: { campagn: { user: { id: userId } }, status: 'pending' },
        });
        const messagesFailed = await this.messageRepo.count({
            where: { campagn: { user: { id: userId } }, status: 'failed' },
        });
        const campagnsSent = await this.campagnRepo.count({
            where: { user: { id: userId }, status: 'sent' },
        });
        const campagnsScheduled = await this.campagnRepo.count({
            where: { user: { id: userId }, status: 'scheduled' },
        });
        return {
            campagns,
            messages,
            contacts,
            templates,
            messagesSent,
            messagesPending,
            messagesFailed,
            campagnsSent,
            campagnsScheduled,
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(compagn_entity_1.Campagn)),
    __param(2, (0, typeorm_1.InjectRepository)(message_entity_1.Message)),
    __param(3, (0, typeorm_1.InjectRepository)(contact_entity_1.Contact)),
    __param(4, (0, typeorm_1.InjectRepository)(templates_entity_1.Template)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map