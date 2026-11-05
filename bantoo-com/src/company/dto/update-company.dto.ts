import {
    IsEmail,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength,
    MinLength,
} from 'class-validator';
import { IfFilled, NormalizeUrl, Trim } from './company-transform';

export class UpdateCompanyDto {
    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(150)
    companyName?: string;

    @Trim()
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(150)
    name?: string;

    @Trim()
    @IsOptional()
    @IsString()
    @MaxLength(30)
    companyPhone?: string;

    @Trim()
    @IfFilled()
    @IsEmail()
    @MaxLength(255)
    companyEmail?: string;

    @Trim()
    @IfFilled()
    @IsString()
    @MaxLength(255)
    companyAddress?: string;

    @NormalizeUrl()
    @IfFilled()
    @IsUrl({ require_tld: false })
    @MaxLength(255)
    companyWebsite?: string;

    @NormalizeUrl()
    @IfFilled()
    @IsUrl({ require_tld: false })
    @MaxLength(500)
    companyLogo?: string;
}