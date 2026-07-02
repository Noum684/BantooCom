import { IsIn, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateCampagnDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsIn(['sms', 'whatsapp'])
  type?: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @IsIn(['draft', 'sent', 'scheduled'])
  status?: string;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsOptional()
  @IsUUID()
  groupId?: string;

  @IsOptional()
  scheduledAt?: Date;
}
