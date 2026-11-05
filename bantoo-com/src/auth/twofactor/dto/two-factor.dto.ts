import { IsString, Length, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class TwoFactorLoginDto {
    @IsString() @MaxLength(2000)
    twoFactorToken!: string;

    /** Code à 6 chiffres de l'application, ou code de secours (XXXXX-XXXXX). */
    @Transform(trim) @IsString() @Length(6, 20)
    code!: string;
}

export class CodeDto {
    @Transform(trim) @IsString() @Length(6, 20)
    code!: string;
}

export class DisableTwoFactorDto {
    @IsString() @MaxLength(200)
    password!: string;

    @Transform(trim) @IsString() @Length(6, 20)
    code!: string;
}