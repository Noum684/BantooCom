import { RolesService } from './roles.service';
export declare class RolesController {
    private service;
    constructor(service: RolesService);
    findAll(): Promise<import("./entities/roles.entity").Role[]>;
    getPermissions(): string[];
    findOne(id: string): Promise<import("./entities/roles.entity").Role | null>;
    create(body: any): Promise<import("./entities/roles.entity").Role>;
    update(id: string, body: any): Promise<import("./entities/roles.entity").Role>;
    remove(id: string): Promise<import("./entities/roles.entity").Role>;
    seed(): Promise<{
        message: string;
    }>;
}
