import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength, IsIn } from 'class-validator';

export class UpdateUserDto {
  @Transform(({value}) => (typeof value === 'string' ? value.trim():value))
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsIn(['ADMIN', 'MEMBER'])
  role?: 'ADMIN' | 'MEMBER';

  @IsOptional()
  @IsIn(['active', 'inactive'])
  status?: 'active' | 'inactive';
}