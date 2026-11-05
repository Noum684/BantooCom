import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsDateString, IsEmail, IsIn, IsNotEmpty, IsObject, IsOptional, IsString, MaxLength, } from 'class-validator';

export type ConsentOrigin = 'import' | 'form' | 'api' | 'manual' | 'opt_in';

const emptyToUndefined = ({value}: {value: unknown}) =>
  value === '' || value === null ? undefined : value;

export class CreateContactDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phone: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsBoolean()
  hasConsent: boolean;

  @IsOptional()
  @IsIn(['import', 'form', 'api', 'manual', 'otp_in'])
  consentOrigin?: ConsentOrigin;

  @IsOptional()
  @IsDateString()
  consentDate?: string

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  consentNote: string;

  @IsOptional()
  @IsBoolean()
  optedOut?: boolean

  @IsOptional()
  @IsDateString()
  optedOutAt?: string

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  optedOutReason?: string;

  @IsOptional()
  @IsObject()
  customFields?: Record<string, unknown>

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  tags: string[];


}