import { IsEmail, IsNotEmpty, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';
import { IfFilled, NormalizeUrl, Trim } from '../../company/dto/company-transform';


export class RegisterDto {
  @IsNotEmpty()
  name!: string;

  @IsEmail()
  email!: string;

  @MinLength(6)
  password!: string;

  @Trim()
  @IfFilled()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  companyName?: string;

  @Trim()
  @IfFilled()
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
  @IsUrl({require_tld: false})
  @MaxLength(255)
  companyWebsite?: string;
}