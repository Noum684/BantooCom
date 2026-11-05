import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserConsent } from './entities/user-consent.entity';
import { AcceptConsentDto } from './dto/accept-consent.dto';
import { CURRENT_LEGAL_VERSION } from './legal.constants';

@Injectable()
export class LegalService {
  constructor(@InjectRepository(UserConsent) private repo: Repository<UserConsent>) {}

  async status(userId: string) {
    const last = await this.repo.findOne({
      where: { userId, version: CURRENT_LEGAL_VERSION },
      order: { acceptedAt: 'DESC' },
    });
    return {
      version: CURRENT_LEGAL_VERSION,
      accepted: !!last,
      acceptedAt: last?.acceptedAt ?? null,
    };
  }

  /** Idempotent : un second appel pour la même version ne crée pas de doublon. */
  async accept(userId: string, dto: AcceptConsentDto, ip?: string, userAgent?: string) {
    if (dto.version !== CURRENT_LEGAL_VERSION) {
      throw new BadRequestException('Les documents légaux ont été mis à jour : rechargez la page.');
    }
    const existing = await this.repo.findOne({ where: { userId, version: dto.version } });
    if (!existing) {
      await this.repo.save(
        this.repo.create({
          userId, version: dto.version, terms: true, privacy: true, cookies: true,
          ip: ip?.slice(0, 64) ?? null,
          userAgent: userAgent?.slice(0, 300) ?? null,
        }),
      );
    }
    return this.status(userId);
  }
}
