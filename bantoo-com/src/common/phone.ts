/** Indicatif utilisé pour les numéros locaux à 8 chiffres (Mali par défaut). */
const defaultCountryCode = () => (process.env.DEFAULT_COUNTRY_CODE ?? '223').replace(/\D/g, '');

/**
 * Numéro au format international E.164 (« +22374399449 »), ou null s'il est invalide.
 *  « 74 39 94 49 » (8 chiffres)   → +223…  (indicatif par défaut)
 *  « 0022374399449 »              → +22374399449
 *  « 22374399449 »                → +22374399449
 */
export function normalizePhone(raw?: string | null): string | null {
  if (!raw) return null;
  let s = String(raw).trim().replace(/[\s.\-()]/g, '');
  if (s.startsWith('00')) s = '+' + s.slice(2);
  if (!s.startsWith('+')) {
    if (/^\d{8}$/.test(s)) s = '+' + defaultCountryCode() + s;
    else if (/^\d{9,15}$/.test(s)) s = '+' + s;
    else return null;
  }
  return /^\+[1-9]\d{7,14}$/.test(s) ? s : null;
}

/** « +223••••49 » : pour les journaux, sans exposer le numéro complet. */
export const maskPhone = (p: string) => (p.length > 6 ? `${p.slice(0, 4)}••••${p.slice(-2)}` : '••••');
