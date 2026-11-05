"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NormalizeUrl = exports.Trim = void 0;
exports.IfFilled = IfFilled;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const Trim = () => (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim() : value));
exports.Trim = Trim;
const NormalizeUrl = () => (0, class_transformer_1.Transform)(({ value }) => {
    if (typeof value !== 'string')
        return value;
    const v = value.trim();
    if (!v)
        return '';
    return /^[a-z][a-z0-0+.-]*:\/\//i.test(v) ? v : `https://${v}`;
});
exports.NormalizeUrl = NormalizeUrl;
function IfFilled() {
    return (target, key) => (0, class_validator_1.ValidateIf)((o) => {
        const v = o[key];
        return v !== undefined && v !== null && v !== '';
    })(target, key);
}
//# sourceMappingURL=company-transform.js.map