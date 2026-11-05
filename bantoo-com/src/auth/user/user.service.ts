import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto } from '../dto/uptdate.dto';
import { CompanyMember, CompanyRole } from '../../company/entities/company-member.entity';
import * as bcrypt from 'bcrypt'
import { CreateMemberDto } from '../../company/dto/create-member.dto';

export interface UserView{
  id: string;
  name: string;
  email: string;
  status: string;
  createAt: Date;
  role: CompanyRole | null;
  isMe: boolean
}
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(CompanyMember) private memberRepo: Repository<CompanyMember>,
    private dataSource: DataSource,
  ) {}

  private view(u: User, role: CompanyRole |null, meId: string): UserView{
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      status: u.status,
      createAt: u.createdAt,
      role,
      isMe:u.id === meId
    }
  }

  private membership(userId: string) {
    return this.memberRepo.findOne({where: { userId}});
  }

  private async requireAdmin(meId: string) {
    const mine = await this.membership(meId);
    if (!mine || mine.role !== CompanyRole.ADMIN){
      throw new ForbiddenException("Seul un administrteur de l'entreprise peut faire cette action");
    }
    return mine;
  }

  private async loadTarget(meId: string, targetId: string) {
    const mine = await this.membership(meId)
    if (targetId === meId){
      const me = await this.userRepo.findOne({where: { id: meId}});
      if(!me) throw new NotFoundException('Utilisateur introuvable');
      return { mine, user: me, role: mine?.role ?? null};
    }
    if (!mine) throw new NotFoundException('Utlisateur introuvable');
    const target = await this.memberRepo.findOne({
      where: { companyId: mine.companyId, userId: targetId},
      relations: ['user'],
    });
    if (!target) throw new NotFoundException('Utilisateur introuvable');
    return { mine, user: target.user, role: target.role};
  }

  async findAll(meId: string): Promise<UserView[]> {
    const mine = await this.membership(meId);
    if (!mine) {
      const me = await this.userRepo.findOne({where: { id: meId}});
      return me ? [ this.view(me, null, meId)] : [];
    }
    const members = await this.memberRepo.find({
      where: { companyId: mine.companyId},
      relations: ['user'],
      order: { createdAt: 'ASC'},
    });
    return members.map((m) => this.view(m.user, m.role, meId));
  }

  async findOne(meId:string, id: string): Promise<UserView> {
    const {user, role} = await this.loadTarget(meId, id);
    return this.view(user, role, meId);
  }

  async create(meId: string, dto: CreateMemberDto): Promise<UserView>{
    const mine = await this.requireAdmin(meId);

    const exists = await this.userRepo.findOne({
      where:{ email: dto.email}
    });
    if (exists) throw new ConflictException('Email déjà utilisé');

    const hashed = await bcrypt.hash(dto.password, 10);
    const role = dto.role === 'ADMIN' ? CompanyRole.ADMIN : CompanyRole.MEMBER;

    const user = await this.dataSource.transaction(async (m) =>{
      const users = m.getRepository(User);
      const saved = await users.save(
      users.create({name: dto.name, email: dto.email, password: hashed}),
      );
      const members = m.getRepository(CompanyMember);
      await members.save(
        members.create({companyId: mine.companyId, userId: saved.id, role}),
      );
      return saved;
    });
    return this.view(user, role, meId)
    
  }

  async update(meId: string, id: string, dto: UpdateUserDto): Promise<UserView> {
    const {mine, user, role} = await this.loadTarget(meId, id);
    const isSelf = id === meId;
    const isAdmin = mine?.role === CompanyRole.ADMIN;

    if (!isSelf && isAdmin) throw new ForbiddenException('Action réservée aux administrateurs');
    if (isSelf && (dto.status !== undefined ||dto.role !== undefined)){
      throw new ForbiddenException('Vous ne pouvez pas modifier votre propre rôle ou status');
    }

    if (dto.name !== undefined) user.name = dto.name;
    if (dto.status !== undefined) user.status = dto.status;
    await this.userRepo.save(user);

    let newRole = role;
    if (dto.role !== undefined && mine){
      const target = await this.memberRepo.findOneOrFail({
        where:{companyId: mine.companyId, userId: id},
      });
      if (target.role === CompanyRole.ADMIN && dto.role === 'MEMBER'){
        const admins = await this.memberRepo.count({
          where:{ companyId: mine.companyId, role: CompanyRole.ADMIN},
        });
        if (admins <= 1) throw new BadRequestException("L'entreprise doit garder au moins un administrateur")
      }
      target.role = dto.role === 'ADMIN' ? CompanyRole.ADMIN : CompanyRole.MEMBER;
      await this.memberRepo.save(target);
      newRole = target.role;
    }
    return this.view(user, newRole, meId)
  }

  async toggleStatus(meId: string, id: string) {
    if (id === meId) throw new ForbiddenException('Vous ne pouvez pas désactiver votre propre compte');
    await this.requireAdmin(meId);
    const { user, role} = await this.loadTarget(meId, id);
    user.status = user.status === 'inactive' ? 'active' : 'inactive';
    await this.userRepo.save(user);
    return this.view(user, role, meId);
  }

  async remove(meId: string, id: string) {
    if (id === meId) throw new ForbiddenException('Vous ne pouvez pas vous retirer vous-même');
    const mine = await this.requireAdmin(meId);
    const target = await this.memberRepo.findOne({
      where: { companyId: mine.companyId, userId: id}
    });
    if (!target) throw new NotFoundException('Utilisateur introuvable');
    await this.memberRepo.remove(target);
    return { message: "Utilisateur retiré de l'entreprise"};

  }
}
;
