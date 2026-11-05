import { Transform } from "class-transformer";
import { ValidateIf } from "class-validator";

export const Trim = () => Transform(({value}) => (typeof value === 'string' ? value.trim() : value));

export const NormalizeUrl = () => Transform(({value}) => {
    if (typeof value !== 'string') return value;
    const v = value.trim();
    if (!v) return '';
    return /^[a-z][a-z0-0+.-]*:\/\//i.test(v) ? v : `https://${v}`;
});

export function IfFilled(): PropertyDecorator {
    return (target, key) => ValidateIf((o) => {
        const v = o[key as string];
        return v !== undefined && v !== null && v !== ''; 
    })(target,key)
}
