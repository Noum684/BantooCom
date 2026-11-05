"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateTicketCode = generateTicketCode;
const crypto_1 = require("crypto");
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function generateTicketCode() {
    let s = '';
    for (const b of (0, crypto_1.randomBytes)(10))
        s += ALPHABET[b % ALPHABET.length];
    return `TK-${s.slice(0, 5)}-${s.slice(5)}`;
}
//# sourceMappingURL=ticket-code.js.map