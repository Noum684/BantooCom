import { Equals, IsString } from 'class-validator';

export class AcceptConsentDto {
  @IsString()
  version!: string;

  @Equals(true, { message: "Vous devez accepter les conditions d'utilisation" })
  terms!: boolean;

  @Equals(true, { message: 'Vous devez accepter la politique de confidentialité' })
  privacy!: boolean;

  @Equals(true, { message: "Vous devez accepter l'utilisation des cookies" })
  cookies!: boolean;
}
