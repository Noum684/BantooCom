import { toDataURL } from 'qrcode';

/** QR code (image PNG en data-URL) d'un texte, ici le code d'un ticket. */
export const qrDataUrl = (text: string, width = 220): Promise<string> =>
  toDataURL(text, { margin: 1, width, errorCorrectionLevel: 'M' });
