import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyMember, CompanyRole } from '../company/entities/company-member.entity';
import { ALL_PERMISSIONS, MEMBER_WITHOUT_ROLE_HAS_FULL_ACCESS } from './permissions.catalog';

export interface Access {
  /** Accès complet (compte sans entreprise, ADMIN d'entreprise, ou membre sans rôle quand c'est autorisé). */
  full: boolean;
  permissions: string[];
  companyId: string | null;
  companyRole: CompanyRole | null;
  roleId: string | null;
  roleName: string | null;
}

@Injectable()
export class PermissionsService {
  constructor(@InjectRepository(CompanyMember) private members: Repository<CompanyMember>) {}

  /** Permissions effectives de l'utilisateur, relues en base à chaque appel (un changement de rôle agit tout de suite). */
  async resolve(userId: string): Promise<Access> {
    const m = await this.members.findOne({ where: { userId }, relations: ['customRole'] });
    const full = (roleId: string | null = null, roleName: string | null = null): Access => ({
      full: true, permissions: [...ALL_PERMISSIONS], companyId: m?.companyId ?? null,
      companyRole: m?.role ?? null, roleId, roleName,
    });

    if (!m) return full();                                  // compte individuel : propriétaire de ses données
    if (m.role === CompanyRole.ADMIN) return full(m.roleId, m.customRole?.name ?? null);
    if (!m.customRole) {
      return MEMBER_WITHOUT_ROLE_HAS_FULL_ACCESS
        ? full()
        : { full: false, permissions: [], companyId: m.companyId, companyRole: m.role, roleId: null, roleName: null };
    }
    const perms = (m.customRole.permissions ?? []).filter((p) => ALL_PERMISSIONS.includes(p));
    return { full: false, permissions: perms, companyId: m.companyId, companyRole: m.role, roleId: m.roleId, roleName: m.customRole.name };
  }

  async can(userId: string, permission: string): Promise<boolean> {
    const a = await this.resolve(userId);
    return a.full || a.permissions.includes(permission);
  }
}
