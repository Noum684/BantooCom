import { randomBytes } from 'crypto';

// 32 symboles sans ambiguïtés (pas de 0/O, 1/I) : 256 est divisible par 32, donc aucun biais.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Ex. « TK-7QH3M-2XK9A » */
export function generateTicketCode(): string {
  let s = '';
  for (const b of randomBytes(10)) s += ALPHABET[b % ALPHABET.length];
  return `TK-${s.slice(0, 5)}-${s.slice(5)}`;
}
