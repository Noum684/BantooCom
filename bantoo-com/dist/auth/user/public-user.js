"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicUser = publicUser;
const PRIVATE = [
    'password', 'resetToken', 'resetTokenExpiry', 'twoFactorSecret', 'twoFactorBackupCodes',
    'twoFactorLastStep', 'tokenVersion', 'failedLogins', 'lockedUntil',
];
function publicUser(user) {
    const copy = { ...user };
    for (const k of PRIVATE)
        delete copy[k];
    return copy;
}
//# sourceMappingURL=public-user.js.map