import { IsIn, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCampagnDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsIn(['sms', 'whatsapp'])
  type!: string;

  @IsNotEmpty()
  @IsString()
  message!: string;

  @IsUUID()
  templateId!: string;

  @IsOptional()
  @IsIn(['draft', 'sent', 'scheduled'])
  status?: string; // draft | scheduled | sent

  @IsOptional()
  @IsUUID()
  groupId?: string;
}
