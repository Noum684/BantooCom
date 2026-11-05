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
exports.LegalService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_consent_entity_1 = require("./entities/user-consent.entity");
const legal_constants_1 = require("./legal.constants");
let LegalService = class LegalService {
    constructor(repo) {
        this.repo = repo;
    }
    async status(userId) {
        const last = await this.repo.findOne({
            where: { userId, version: legal_constants_1.CURRENT_LEGAL_VERSION },
            order: { acceptedAt: 'DESC' },
        });
        return {
            version: legal_constants_1.CURRENT_LEGAL_VERSION,
            accepted: !!last,
            acceptedAt: last?.acceptedAt ?? null,
        };
    }
    async accept(userId, dto, ip, userAgent) {
        if (dto.version !== legal_constants_1.CURRENT_LEGAL_VERSION) {
            throw new common_1.BadRequestException('Les documents légaux ont été mis à jour : rechargez la page.');
        }
        const existing = await this.repo.findOne({ where: { userId, version: dto.version } });
        if (!existing) {
            await this.repo.save(this.repo.create({
                userId, version: dto.version, terms: true, privacy: true, cookies: true,
                ip: ip?.slice(0, 64) ?? null,
                userAgent: userAgent?.slice(0, 300) ?? null,
            }));
        }
        return this.status(userId);
    }
};
exports.LegalService = LegalService;
exports.LegalService = LegalService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_consent_entity_1.UserConsent)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], LegalService);
//# sourceMappingURL=legal.service.js.map