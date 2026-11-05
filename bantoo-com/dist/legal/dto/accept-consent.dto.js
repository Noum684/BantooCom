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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcceptConsentDto = void 0;
const class_validator_1 = require("class-validator");
class AcceptConsentDto {
}
exports.AcceptConsentDto = AcceptConsentDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AcceptConsentDto.prototype, "version", void 0);
__decorate([
    (0, class_validator_1.Equals)(true, { message: "Vous devez accepter les conditions d'utilisation" }),
    __metadata("design:type", Boolean)
], AcceptConsentDto.prototype, "terms", void 0);
__decorate([
    (0, class_validator_1.Equals)(true, { message: 'Vous devez accepter la politique de confidentialité' }),
    __metadata("design:type", Boolean)
], AcceptConsentDto.prototype, "privacy", void 0);
__decorate([
    (0, class_validator_1.Equals)(true, { message: "Vous devez accepter l'utilisation des cookies" }),
    __metadata("design:type", Boolean)
], AcceptConsentDto.prototype, "cookies", void 0);
//# sourceMappingURL=accept-consent.dto.js.map