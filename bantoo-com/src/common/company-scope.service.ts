import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyMember, CompanyRole } from '../company/entities/company-member.entity';

/**
 * Isolation multi-entreprise : toutes les données ticketing / transactions
 * sont rattachées à l'entreprise de l'utilisateur connecté.
 */
@Injectable()
export class CompanyScope {
  constructor(
    @InjectRepository(CompanyMember) private readonly members: Repository<CompanyMember>,
  ) {}

  async membership(userId: string): Promise<CompanyMember> {
    const m = await this.members.findOne({ where: { userId } });
    if (!m) {
      throw new ForbiddenException({
        statusCode: 403,
        code: 'NO_COMPANY',
        message: "Renseignez d'abord votre entreprise (Paramètres → Entreprise).",
      });
    }
    return m;
  }

  async companyId(userId: string): Promise<string> {
    return (await this.membership(userId)).companyId;
  }

  async requireAdmin(userId: string): Promise<CompanyMember> {
    const m = await this.membership(userId);
    if (m.role !== CompanyRole.ADMIN) {
      throw new ForbiddenException("Action réservée aux administrateurs de l'entreprise");
    }
    return m;
  }
}
