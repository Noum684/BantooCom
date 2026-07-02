import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateTemplateDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsIn(['sms', 'whatsapp'])
  type?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}
