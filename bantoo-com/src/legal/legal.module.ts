import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserConsent } from './entities/user-consent.entity';
import { LegalService } from './legal.service';
import { LegalController } from './legal.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UserConsent])],
  controllers: [LegalController],
  providers: [LegalService],
})
export class LegalModule {}
