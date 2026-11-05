import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyMember } from '../company/entities/company-member.entity';
import { CompanyScope } from './company-scope.service';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyMember])],
  providers: [CompanyScope],
  exports: [CompanyScope],
})
export class CommonModule {}
