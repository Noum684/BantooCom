import { IsNotEmpty,} from 'class-validator';

export class CreateContactDto {
  @IsNotEmpty()
  name!: string;

  @IsNotEmpty()
  phone!: string;

  @IsNotEmpty()
  email!: string;


}