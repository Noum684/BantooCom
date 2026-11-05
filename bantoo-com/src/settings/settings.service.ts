import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/user/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { CompanyService } from '../company/company.service';

@Injectable()
export class SettingsService {
    constructor(
        @InjectRepository(User)
        private userRepo: Repository<User>,
        private readonly companyService: CompanyService,
    ) { }

    async getCompany(userId: string) {
        return this.companyService.getMyCompany(userId);
    }

    async updateCompany(userId: string, data: any) {
        return this.companyService.updateMyCompany(userId, data);
    }

    async getProfile(userId: string) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException('Utilisateur introuvable');
        const { password, ...profile } = user;
        return profile;
    }

    async updateProfile(userId: string, data: { name?: string; email?: string }) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException('Utilisateur introuvable');
        if (data.name) user.name = data.name;
        if (data.email) user.email = data.email;
        await this.userRepo.save(user);
        const { password, ...result } = user;
        return result;
    }

    async changePassword(userId: string, currentPassword: string, newPassword: string) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException('Utilisateur introuvable');
        if (!user.password) throw new BadRequestException('Ce compte utilise Google OAuth');
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) throw new BadRequestException('Mot de passe actuel incorrect');
        user.password = await bcrypt.hash(newPassword, 10);
        await this.userRepo.save(user);
        return { message: 'Mot de passe modifié avec succès' };
    }
}

