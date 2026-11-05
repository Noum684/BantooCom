import {
    IsEmail,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength,
    MinLength,
} from 'class-validator';
import { IfFilled, NormalizeUrl, Trim } from './company-transform';

export class CreateCompanyDto {
    @Trim()
    @IsString()
    @MinLength(2)
    @MaxLength(150)
    name!: string;

    @Trim()
    @IfFilled()
    @IsString()
    @MaxLength(30)
    phone?: string;

    @Trim()
    @IfFilled()
    @IsEmail()
    @MaxLength(255)
    email?: string;

    @Trim()
    @IfFilled()
    @IsString()
    @MaxLength(255)
    address?: string;

    @NormalizeUrl()
    @IfFilled()
    @IsUrl({ require_tld: false })
    @MaxLength(255)
    website?: string;

    @NormalizeUrl()
    @IfFilled()
    @IsUrl({ require_tld: false })
    @MaxLength(500)
    logoUrl?: string;
}