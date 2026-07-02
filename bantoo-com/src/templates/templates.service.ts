import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Template } from './entities/templates.entity';
import { Repository } from 'typeorm';
import { CreateTemplateDto, SMS_MAX_LENGTH } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Injectable()
export class TemplatesService {
    constructor(
        @InjectRepository(Template)
        private templatesRepository: Repository<Template>,
    ) { }


    private applyChannelRules(data: { type: string; content: string; imageUrl?: string }) {
        const result = { ...data };

        if (result.type === 'sms') {
            result.imageUrl = undefined;
            if (result.content && result.content.length > SMS_MAX_LENGTH) {
                result.content = result.content.slice(0, SMS_MAX_LENGTH);
            }
        }

        return result;
    }

    create(userId: string, data: CreateTemplateDto) {
        const cleaned = this.applyChannelRules(data);
        const template = this.templatesRepository.create({
            ...cleaned,
            user: { id: userId } as any,
        });
        return this.templatesRepository.save(template);
    }

    findAllByUser(userId: string) {
        return this.templatesRepository.find({
            where: { user: { id: userId } },
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(userId: string, id: string) {
        const template = await this.templatesRepository.findOne({
            where: { id },
            relations: ['user'],
        });
        if (!template) throw new NotFoundException('Template introuvable');
        if (template.user.id !== userId) throw new ForbiddenException('Accès refusé');
        return template;
    }

    async update(userId: string, id: string, data: UpdateTemplateDto) {
        const template = await this.findOne(userId, id);
        const mergedType = data.type || template.type;
        const cleaned = this.applyChannelRules({
            type: mergedType,
            content: data.content ?? template.content,
            imageUrl: data.imageUrl ?? template.imageUrl,
        });
        Object.assign(template, { ...data, ...cleaned });
        return this.templatesRepository.save(template);
    }

    async remove(userId: string, id: string) {
        const template = await this.findOne(userId, id);
        return this.templatesRepository.remove(template);
    }
}
