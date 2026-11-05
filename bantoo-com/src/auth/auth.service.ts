import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './user/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { CompanyService } from '../company/company.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
    private mailService: MailService,
    private companyService: CompanyService,
    private dataSource: DataSource,
  ) { }

  async register(dto: RegisterDto) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new UnauthorizedException('Email déjà utilisé');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const companyName = dto.companyName?.trim();
    // const user = this.userRepo.create({ name: dto.name, email: dto.email, password: hashedPassword });
    const saved = await this.dataSource.transaction(async(manager) =>{
      const users = manager.getRepository(User);
      const user = await users.save(
        users.create({name: dto.name, email: dto.email, password: hashedPassword}),
      );
      if(companyName){
        await this.companyService.createCompany(user.id,{
          name: companyName,
          phone: dto.companyPhone,
          email: dto.companyEmail,
          address: dto.companyAddress,
          website: dto.companyWebsite
        },
      manager,
    );
      }
      return user;
    });
    const { password, ...result } = saved;
    return result;
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect');

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Email ou mot de passe incorrect');
    if (user.status === 'inactive') throw new UnauthorizedException('Compte désactivé. Contactez votre administrateur.');

    const payload = { sub: user.id, email: user.email, name: user.name, role: user.roles };
    const { password, ...userWithoutPassword } = user;
    return { access_token: this.jwtService.sign(payload), user: userWithoutPassword };
  }

  async findById(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) return null;
    const { password, ...result } = user;
    return result;
  }

  async forgotPassword(email: string) {
    const user = await this.userRepo.findOne({
      where: { email },
    });

    // Même réponse, que l'adresse existe ou non.
    if (!user) {
      return {
        message: 'Si cet email existe, un lien a été envoyé.',
      };
    }

    const token = crypto.randomBytes(32).toString('hex');

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await this.userRepo.update(user.id, {
      resetToken: tokenHash,
      resetTokenExpiry: expiry,
    } as any);

    const resetUrl =
      `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await this.mailService.sendPasswordResetEmail(
      user.email,
      resetUrl,
    );

    return {
      message: 'Si cet email existe, un lien a été envoyé.',
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await this.userRepo.findOne({
      where: { resetToken: tokenHash } as any,
    });
    // const user = await this.userRepo.findOne({ where: { resetToken: token } as any }); 
    if (!user) throw new BadRequestException('Token invalide ou expiré');

    const expiry = (user as any).resetTokenExpiry;
    if (!expiry || new Date() > new Date(expiry)) {
      throw new BadRequestException('Token expiré, veuillez recommencer');
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.userRepo.update(user.id, { password: hashed, resetToken: null, resetTokenExpiry: null } as any);
    return { message: 'Mot de passe réinitialisé avec succès' };
  }
}