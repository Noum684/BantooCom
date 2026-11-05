import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { IsAppPassword } from '../../common/password';

const trim = ({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value;

export class CreateMemberDto {
    @Transform(trim)
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    name!: string;

    @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
    @IsEmail()
    @MaxLength(255)
    email!: string;

    @IsAppPassword()
    password!: string;

    @IsOptional()
    @IsIn(['ADMIN', 'MEMBER'])
    role?: 'ADMIN' | 'MEMBER';
}
