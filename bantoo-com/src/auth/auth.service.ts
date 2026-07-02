import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new UnauthorizedException('Email déjà utilisé');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({ name: dto.name, email: dto.email, password: hashedPassword });
    const saved = await this.userRepo.save(user);
    const { password, ...result } = saved;
    return result;
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect');

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Email ou mot de passe incorrect');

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
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) return { message: 'Si cet email existe, un lien a été envoyé.' };

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 1000 * 60 * 60); // 1h

    await this.userRepo.update(user.id, { resetToken: token, resetTokenExpiry: expiry } as any);

    //  afficher le token dans les logs backend
    console.log(`\n Reset token pour ${email}:`);
    console.log(`http://localhost:4200/reset-password?token=${token}\n`);

    return { message: 'Si cet email existe, un lien a été envoyé.' };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.userRepo.findOne({ where: { resetToken: token } as any });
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