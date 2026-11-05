import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

/** Plafond par appel : au-delà, utiliser plusieurs requêtes. */
export const MAX_CONTACTS_PER_CALL = 5000;

export class CreateGroupDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(100)
  name!: string;

  @Transform(emptyToUndefined) @IsOptional() @IsString() @MaxLength(500)
  description?: string;

  /** Contacts à rattacher dès la création (les doublons sont ignorés). */
  @IsOptional() @IsArray() @ArrayMaxSize(MAX_CONTACTS_PER_CALL) @IsUUID('all', { each: true })
  contactIds?: string[];
}

export class UpdateGroupDto {
  @Transform(trim) @IsOptional() @IsString() @MinLength(1) @MaxLength(100)
  name?: string;

  @IsOptional() @IsString() @MaxLength(500)
  description?: string;
}

export class AddContactDto {
  @IsUUID('all')
  contactId!: string;
}

export class AddContactsDto {
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(MAX_CONTACTS_PER_CALL) @IsUUID('all', { each: true })
  contactIds!: string[];
}
