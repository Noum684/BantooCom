import { PermissionService } from '../services/permission.service';
export declare class PermissionController {
    private readonly service;
    constructor(service: PermissionService);
    create(body: {
        name: string;
        description?: string;
    }): Promise<import("./entities/permission.entity").Permission>;
    findAll(): Promise<import("./entities/permission.entity").Permission[]>;
    findOne(id: string): Promise<import("./entities/permission.entity").Permission>;
    update(id: string, body: {
        name?: string;
        description?: string;
    }): Promise<import("./entities/permission.entity").Permission>;
    remove(id: string): Promise<import("./entities/permission.entity").Permission>;
    seed(): Promise<{
        created: number;
        total: number;
    }>;
}
