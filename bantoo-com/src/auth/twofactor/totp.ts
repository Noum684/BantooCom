import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf: Buffer): string {
    let bits = 0, value = 0, out = '';
    for (const b of buf) {
        value = (value << 8) | b;
        bits += 8;
        while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) out += B32[(value << (5 - bits)) & 31];
    return out;
}

export function base32Decode(input: string): Buffer {
    const clean = input.replace(/=+$/, '').replace(/\\s/g, '').toUpperCase();
    let bits = 0, value = 0;
    const out: number[] = [];
    for (const c of clean) {
        const i = B32.indexOf(c);
        if (i < 0) throw new Error('base32 invalide');
        value = (value << 5) | i;
        bits += 5;
        if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
    }
    return Buffer.from(out);
}

/** 160 bits aléatoires, encodés en base32 (32 caractères) : le format attendu par Google Authenticator & co. */
export const generateTotpSecret = () => base32Encode(randomBytes(20));

export function hotp(secret: Buffer, counter: number, digits = 6): string {
    const msg = Buffer.alloc(8);
    msg.writeBigUInt64BE(BigInt(counter));
    const h = createHmac('sha1', secret).update(msg).digest();
    const o = h[h.length - 1] & 0x0f;
    const bin = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
    return String(bin % 10 ** digits).padStart(digits, '0');
}

export const totpAt = (secretB32: string, atMs = Date.now(), digits = 6) =>
    hotp(base32Decode(secretB32), Math.floor(atMs / 30000), digits);

/**
 * Cherche token dans la fenêtre ±1 période (tolère l'écart d'horloge du téléphone).
 * Retourne le numéro de période correspondant, ou null. Comparaison à temps constant.
 */
export function matchTotpStep(secretB32: string, token: string, atMs = Date.now(), window = 1): number | null {
    if (!/^\\d{6}$/.test(token)) return null;
    const secret = base32Decode(secretB32);
    const base = Math.floor(atMs / 30000);
    let found: number | null = null;
    for (let w = -window; w <= window; w++) {
        const expected = Buffer.from(hotp(secret, base + w));
        if (timingSafeEqual(expected, Buffer.from(token))) found = base + w;
    }
    return found;
}

export const otpauthUrl = (account: string, issuer: string, secret: string) =>
    `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)} +?secret = ${ secret }& issuer=${ encodeURIComponent(issuer) }& algorithm=SHA1 & digits=6 & period=30;`
//   """.replace('\\\\s','\\s').replace('\\\\d','\\d'))