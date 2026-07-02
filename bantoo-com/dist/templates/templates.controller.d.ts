import { Request } from 'express';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class TemplatesController {
    private templatesService;
    constructor(templatesService: TemplatesService);
    create(req: AuthReq, body: CreateTemplateDto): Promise<import("./entities/templates.entity").Template>;
    findAll(req: AuthReq): Promise<import("./entities/templates.entity").Template[]>;
    findOne(req: AuthReq, id: string): Promise<import("./entities/templates.entity").Template>;
    update(req: AuthReq, id: string, body: UpdateTemplateDto): Promise<import("./entities/templates.entity").Template>;
    remove(req: AuthReq, id: string): Promise<import("./entities/templates.entity").Template>;
    uploadImage(file: Express.Multer.File): {
        imageUrl: string;
    };
}
export {};
