import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

/**
 * Clé dédiée TWO_FACTOR_ENC_KEY (recommandé) ; à défaut dérivée de JWT_SECRET.
 * Si la clé change, les secrets 2FA existants ne sont plus lisibles : les utilisateurs devront reconfigurer leur 2FA.
 */
const key = () =>
    createHash('sha256').update(process.env.TWO_FACTOR_ENC_KEY || process.env.JWT_SECRET || '').digest();

export function encryptSecret(plain: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key(), iv);
    const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    return [iv, cipher.getAuthTag(), enc].map((b) => b.toString('hex')).join(':');
}

export function decryptSecret(payload: string): string {
    const [iv, tag, enc] = payload.split(':').map((h) => Buffer.from(h, 'hex'));
    const decipher = createDecipheriv('aes-256-gcm', key(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
}