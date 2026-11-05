import { Transform } from 'class-transformer';
import {
  IsDateString, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

export const EVENT_STATUSES = ['draft', 'published', 'closed', 'cancelled'] as const;

export class CreateEventDto {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(150)
  title!: string;

  @Transform(emptyToUndefined) @IsOptional() @IsString() @MaxLength(5000)
  description?: string;

  @Transform(emptyToUndefined) @IsOptional() @IsString() @MaxLength(200)
  venue?: string;

  @IsDateString()
  startsAt!: string;

  @Transform(emptyToUndefined) @IsOptional() @IsDateString()
  endsAt?: string;

  @IsOptional() @IsInt() @Min(0) @Max(1_000_000)
  capacity?: number;

  @IsOptional() @IsInt() @Min(0) @Max(100_000_000)
  price?: number;

  @IsOptional() @IsIn(EVENT_STATUSES as unknown as string[])
  status?: (typeof EVENT_STATUSES)[number];
}

export class UpdateEventDto {
  @Transform(trim) @IsOptional() @IsString() @MinLength(2) @MaxLength(150)
  title?: string;

  @IsOptional() @IsString() @MaxLength(5000)
  description?: string;

  @IsOptional() @IsString() @MaxLength(200)
  venue?: string;

  @IsOptional() @IsDateString()
  startsAt?: string;

  @Transform(emptyToUndefined) @IsOptional() @IsDateString()
  endsAt?: string;

  @IsOptional() @IsInt() @Min(0) @Max(1_000_000)
  capacity?: number;

  @IsOptional() @IsInt() @Min(0) @Max(100_000_000)
  price?: number;

  @IsOptional() @IsIn(EVENT_STATUSES as unknown as string[])
  status?: (typeof EVENT_STATUSES)[number];
}

export class ScanDto {
  @Transform(trim) @IsString() @MinLength(3) @MaxLength(64)
  code!: string;

  @Transform(emptyToUndefined) @IsOptional() @IsUUID()
  eventId?: string;
}

export class SendTicketDto {
  @IsIn(['sms', 'whatsapp'])
  channel!: 'sms' | 'whatsapp';
}
