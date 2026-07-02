import { IsIn, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength, ValidateIf } from 'class-validator';

export const SMS_MAX_LENGTH = 160;

export class CreateTemplateDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsNotEmpty()
  @IsString()
  content!: string;

  @IsIn(['sms', 'whatsapp'])
  type!: string;

  /**
   * imageUrl n'est accepté que pour les templates WhatsApp.
   * Peut être soit une URL externe (http/https), soit un chemin
   * relatif renvoyé par l'endpoint d'upload (/uploads/templates/xxx.jpg).
   */
  @ValidateIf((o) => o.type === 'whatsapp' && !!o.imageUrl)
  @IsString()
  @IsOptional()
  imageUrl?: string;
}
