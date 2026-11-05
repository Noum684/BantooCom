import { applyDecorators } from '@nestjs/common';
import { IsString, Matches, MaxLength, MinLength, registerDecorator } from 'class-validator';

/** Coût bcrypt (12 ≈ 250 ms par hachage : freine les attaques par dictionnaire hors ligne). */
export const BCRYPT_COST = 12;

const COMMON = new Set([
    'password', 'password1', 'passw0rd', '12345678', '123456789', '1234567890', '123123123', '11111111',
    '00000000', '87654321', 'qwerty123', 'qwertyuiop', 'azerty123', 'azertyuiop', 'azerty12', 'abcd1234',
    'motdepasse', 'motdepasse1', 'admin123', 'welcome1', 'iloveyou1', 'football1', '1q2w3e4r', 'bantoo123',
    'bantoo2026', 'changeme1', 'letmein123', 'monmotdepasse1',
]);

function NotCommonPassword() {
    return (target: object, propertyName: string | symbol): void =>{
        if(typeof propertyName !== 'string')
            return;
        registerDecorator({
            name: 'notCommonPassword',
            target: target.constructor,
            propertyName,
            validator: {
                validate: (v: unknown) => typeof v !== 'string' || !COMMON.has(v.toLowerCase()),
                defaultMessage: () => 'Ce mot de passe est trop courant : choisissez-en un autre',
            },
        });
    }
}

/** 8 à 72 caractères (bcrypt ignore au-delà), au moins une lettre et un chiffre, pas dans la liste des mots de passe courants. */
export function IsAppPassword() {
    return applyDecorators(
        IsString(),
        MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' }),
        MaxLength(72, { message: 'Le mot de passe ne peut pas dépasser 72 caractères' }),
        Matches(/[A-Za-z]/, { message: 'Le mot de passe doit contenir au moins une lettre' }),
        Matches(/\d/, { message: 'Le mot de passe doit contenir au moins un chiffre' }),
        NotCommonPassword(),
    );
}