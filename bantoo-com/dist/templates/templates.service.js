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
exports.TemplatesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const templates_entity_1 = require("./entities/templates.entity");
const typeorm_2 = require("typeorm");
const create_template_dto_1 = require("./dto/create-template.dto");
let TemplatesService = class TemplatesService {
    constructor(templatesRepository) {
        this.templatesRepository = templatesRepository;
    }
    applyChannelRules(data) {
        const result = { ...data };
        if (result.type === 'sms') {
            result.imageUrl = undefined;
            if (result.content && result.content.length > create_template_dto_1.SMS_MAX_LENGTH) {
                result.content = result.content.slice(0, create_template_dto_1.SMS_MAX_LENGTH);
            }
        }
        return result;
    }
    create(userId, data) {
        const cleaned = this.applyChannelRules(data);
        const template = this.templatesRepository.create({
            ...cleaned,
            user: { id: userId },
        });
        return this.templatesRepository.save(template);
    }
    findAllByUser(userId) {
        return this.templatesRepository.find({
            where: { user: { id: userId } },
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(userId, id) {
        const template = await this.templatesRepository.findOne({
            where: { id },
            relations: ['user'],
        });
        if (!template)
            throw new common_1.NotFoundException('Template introuvable');
        if (template.user.id !== userId)
            throw new common_1.ForbiddenException('Accès refusé');
        return template;
    }
    async update(userId, id, data) {
        const template = await this.findOne(userId, id);
        const mergedType = data.type || template.type;
        const cleaned = this.applyChannelRules({
            type: mergedType,
            content: data.content ?? template.content,
            imageUrl: data.imageUrl ?? template.imageUrl,
        });
        Object.assign(template, { ...data, ...cleaned });
        return this.templatesRepository.save(template);
    }
    async remove(userId, id) {
        const template = await this.findOne(userId, id);
        return this.templatesRepository.remove(template);
    }
};
exports.TemplatesService = TemplatesService;
exports.TemplatesService = TemplatesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(templates_entity_1.Template)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TemplatesService);
//# sourceMappingURL=templates.service.js.map