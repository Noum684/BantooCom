"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.otpauthUrl = exports.totpAt = exports.generateTotpSecret = void 0;
exports.base32Encode = base32Encode;
exports.base32Decode = base32Decode;
exports.hotp = hotp;
exports.matchTotpStep = matchTotpStep;
const crypto_1 = require("crypto");
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(buf) {
    let bits = 0, value = 0, out = '';
    for (const b of buf) {
        value = (value << 8) | b;
        bits += 8;
        while (bits >= 5) {
            out += B32[(value >>> (bits - 5)) & 31];
            bits -= 5;
        }
    }
    if (bits > 0)
        out += B32[(value << (5 - bits)) & 31];
    return out;
}
function base32Decode(input) {
    const clean = input.replace(/=+$/, '').replace(/\\s/g, '').toUpperCase();
    let bits = 0, value = 0;
    const out = [];
    for (const c of clean) {
        const i = B32.indexOf(c);
        if (i < 0)
            throw new Error('base32 invalide');
        value = (value << 5) | i;
        bits += 5;
        if (bits >= 8) {
            out.push((value >>> (bits - 8)) & 255);
            bits -= 8;
        }
    }
    return Buffer.from(out);
}
const generateTotpSecret = () => base32Encode((0, crypto_1.randomBytes)(20));
exports.generateTotpSecret = generateTotpSecret;
function hotp(secret, counter, digits = 6) {
    const msg = Buffer.alloc(8);
    msg.writeBigUInt64BE(BigInt(counter));
    const h = (0, crypto_1.createHmac)('sha1', secret).update(msg).digest();
    const o = h[h.length - 1] & 0x0f;
    const bin = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
    return String(bin % 10 ** digits).padStart(digits, '0');
}
const totpAt = (secretB32, atMs = Date.now(), digits = 6) => hotp(base32Decode(secretB32), Math.floor(atMs / 30000), digits);
exports.totpAt = totpAt;
function matchTotpStep(secretB32, token, atMs = Date.now(), window = 1) {
    if (!/^\\d{6}$/.test(token))
        return null;
    const secret = base32Decode(secretB32);
    const base = Math.floor(atMs / 30000);
    let found = null;
    for (let w = -window; w <= window; w++) {
        const expected = Buffer.from(hotp(secret, base + w));
        if ((0, crypto_1.timingSafeEqual)(expected, Buffer.from(token)))
            found = base + w;
    }
    return found;
}
const otpauthUrl = (account, issuer, secret) => `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)} +?secret = ${secret}& issuer=${encodeURIComponent(issuer)}& algorithm=SHA1 & digits=6 & period=30;`;
exports.otpauthUrl = otpauthUrl;
//# sourceMappingURL=totp.js.map