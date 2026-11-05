"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryptSecret = encryptSecret;
exports.decryptSecret = decryptSecret;
const crypto_1 = require("crypto");
const key = () => (0, crypto_1.createHash)('sha256').update(process.env.TWO_FACTOR_ENC_KEY || process.env.JWT_SECRET || '').digest();
function encryptSecret(plain) {
    const iv = (0, crypto_1.randomBytes)(12);
    const cipher = (0, crypto_1.createCipheriv)('aes-256-gcm', key(), iv);
    const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    return [iv, cipher.getAuthTag(), enc].map((b) => b.toString('hex')).join(':');
}
function decryptSecret(payload) {
    const [iv, tag, enc] = payload.split(':').map((h) => Buffer.from(h, 'hex'));
    const decipher = (0, crypto_1.createDecipheriv)('aes-256-gcm', key(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
}
//# sourceMappingURL=secret-crypto.js.map