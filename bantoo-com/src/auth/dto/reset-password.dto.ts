import { IsEmail, IsString, MaxLength } from 'class-validator';
import { IsAppPassword } from '../../common/password';

export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @IsString()
  @MaxLength(200)
  token: string;

  @IsAppPassword()
  newPassword: string;
}
