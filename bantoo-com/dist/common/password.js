"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BCRYPT_COST = void 0;
exports.IsAppPassword = IsAppPassword;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
exports.BCRYPT_COST = 12;
const COMMON = new Set([
    'password', 'password1', 'passw0rd', '12345678', '123456789', '1234567890', '123123123', '11111111',
    '00000000', '87654321', 'qwerty123', 'qwertyuiop', 'azerty123', 'azertyuiop', 'azerty12', 'abcd1234',
    'motdepasse', 'motdepasse1', 'admin123', 'welcome1', 'iloveyou1', 'football1', '1q2w3e4r', 'bantoo123',
    'bantoo2026', 'changeme1', 'letmein123', 'monmotdepasse1',
]);
function NotCommonPassword() {
    return (target, propertyName) => {
        if (typeof propertyName !== 'string')
            return;
        (0, class_validator_1.registerDecorator)({
            name: 'notCommonPassword',
            target: target.constructor,
            propertyName,
            validator: {
                validate: (v) => typeof v !== 'string' || !COMMON.has(v.toLowerCase()),
                defaultMessage: () => 'Ce mot de passe est trop courant : choisissez-en un autre',
            },
        });
    };
}
function IsAppPassword() {
    return (0, common_1.applyDecorators)((0, class_validator_1.IsString)(), (0, class_validator_1.MinLength)(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' }), (0, class_validator_1.MaxLength)(72, { message: 'Le mot de passe ne peut pas dépasser 72 caractères' }), (0, class_validator_1.Matches)(/[A-Za-z]/, { message: 'Le mot de passe doit contenir au moins une lettre' }), (0, class_validator_1.Matches)(/\d/, { message: 'Le mot de passe doit contenir au moins un chiffre' }), NotCommonPassword());
}
//# sourceMappingURL=password.js.map