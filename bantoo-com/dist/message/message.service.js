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
exports.MessageService = void 0;
const common_1 = require("@nestjs/common");
const message_entity_1 = require("./entities/message.entity");
const typeorm_1 = require("typeorm");
const typeorm_2 = require("@nestjs/typeorm");
let MessageService = class MessageService {
    constructor(messageRepository) {
        this.messageRepository = messageRepository;
    }
    findAllByUser(userId) {
        return this.messageRepository.find({
            where: { campagn: { user: { id: userId } } },
            relations: ['contact', 'campagn', 'provider'],
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(userId, id) {
        const message = await this.messageRepository.findOne({
            where: { id },
            relations: ['contact', 'campagn', 'campagn.user', 'provider'],
        });
        if (!message)
            throw new common_1.NotFoundException('Message introuvable');
        if (message.campagn?.user?.id !== userId)
            throw new common_1.ForbiddenException('Accès refusé');
        return message;
    }
    async remove(userId, id) {
        const message = await this.findOne(userId, id);
        return this.messageRepository.remove(message);
    }
};
exports.MessageService = MessageService;
exports.MessageService = MessageService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectRepository)(message_entity_1.Message)),
    __metadata("design:paramtypes", [typeorm_1.Repository])
], MessageService);
//# sourceMappingURL=message.service.js.map