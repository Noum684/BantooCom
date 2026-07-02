import { Template } from './entities/templates.entity';
import { Repository } from 'typeorm';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
export declare class TemplatesService {
    private templatesRepository;
    constructor(templatesRepository: Repository<Template>);
    private applyChannelRules;
    create(userId: string, data: CreateTemplateDto): Promise<Template>;
    findAllByUser(userId: string): Promise<Template[]>;
    findOne(userId: string, id: string): Promise<Template>;
    update(userId: string, id: string, data: UpdateTemplateDto): Promise<Template>;
    remove(userId: string, id: string): Promise<Template>;
}
