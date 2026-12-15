"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.maskPhone = void 0;
exports.normalizePhone = normalizePhone;
const defaultCountryCode = () => (process.env.DEFAULT_COUNTRY_CODE ?? '223').replace(/\D/g, '');
function normalizePhone(raw) {
    if (!raw)
        return null;
    let s = String(raw).trim().replace(/[\s.\-()]/g, '');
    if (s.startsWith('00'))
        s = '+' + s.slice(2);
    if (!s.startsWith('+')) {
        if (/^\d{8}$/.test(s))
            s = '+' + defaultCountryCode() + s;
        else if (/^\d{9,15}$/.test(s))
            s = '+' + s;
        else
            return null;
    }
    return /^\+[1-9]\d{7,14}$/.test(s) ? s : null;
}
const maskPhone = (p) => (p.length > 6 ? `${p.slice(0, 4)}••••${p.slice(-2)}` : '••••');
exports.maskPhone = maskPhone;
//# sourceMappingURL=phone.js.map