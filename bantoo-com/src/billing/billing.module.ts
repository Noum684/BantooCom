import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { Subscription } from './entities/subscription.entity';
import { CreditPack } from './entities/credit-pack.entity';
import { User } from '../auth/user/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription, CreditPack, User]),
    HttpModule,
  ],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
