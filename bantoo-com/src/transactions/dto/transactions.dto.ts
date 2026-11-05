import { Transform } from 'class-transformer';
import {
  IsEmail, IsIn, IsInt, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

export const PAYMENT_METHODS = ['cash', 'orange_money', 'wave', 'moov_money', 'card', 'other'] as const;

export class CreateMerchantDto {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(150)
  name!: string;

  @Transform(emptyToUndefined) @IsOptional() @IsString() @MaxLength(30)
  phone?: string;

  @Transform(emptyToUndefined) @IsOptional() @IsEmail() @MaxLength(255)
  email?: string;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(100)
  commissionRate!: number;
}

export class UpdateMerchantDto {
  @Transform(trim) @IsOptional() @IsString() @MinLength(2) @MaxLength(150)
  name?: string;

  @IsOptional() @IsString() @MaxLength(30)
  phone?: string;

  @Transform(emptyToUndefined) @IsOptional() @IsEmail() @MaxLength(255)
  email?: string;

  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(100)
  commissionRate?: number;

  @IsOptional() @IsIn(['active', 'suspended'])
  status?: 'active' | 'suspended';
}

export class SaleDto {
  @IsUUID()
  eventId!: string;

  @IsInt() @Min(1) @Max(50)
  quantity!: number;

  @Transform(trim) @IsString() @MinLength(2) @MaxLength(150)
  holderName!: string;

  @Transform(emptyToUndefined) @IsOptional() @IsString() @MaxLength(30)
  holderPhone?: string;

  @Transform(emptyToUndefined) @IsOptional() @IsEmail() @MaxLength(255)
  holderEmail?: string;

  @Transform(emptyToUndefined) @IsOptional() @IsUUID()
  merchantId?: string;

  @IsOptional() @IsIn(PAYMENT_METHODS as unknown as string[])
  method?: (typeof PAYMENT_METHODS)[number];

  @Transform(emptyToUndefined) @IsOptional() @IsString() @MaxLength(100)
  externalRef?: string;
}

export class RefundDto {
  @Transform(emptyToUndefined) @IsOptional() @IsString() @MaxLength(300)
  reason?: string;
}

/** Achat en ligne par un client (page publique, sans compte). */
export class CheckoutDto {
  @IsInt() @Min(1) @Max(10)
  quantity!: number;

  @Transform(trim) @IsString() @MinLength(2) @MaxLength(150)
  buyerName!: string;

  /** Obligatoire : sert à envoyer les tickets par SMS. */
  @Transform(trim) @IsString() @MinLength(6) @MaxLength(30)
  buyerPhone!: string;

  @Transform(emptyToUndefined) @IsOptional() @IsEmail() @MaxLength(255)
  buyerEmail?: string;

  /** Identifiant d'un marchand (lien de parrainage) : il touchera la commission. */
  @Transform(emptyToUndefined) @IsOptional() @IsUUID()
  ref?: string;
}
