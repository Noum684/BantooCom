import { ProvidersService } from './providers.service';
export declare class ProvidersController {
    private service;
    constructor(service: ProvidersService);
    findAll(): Promise<import("./entities/providers.entity").Provider[]>;
    findOne(id: string): Promise<import("./entities/providers.entity").Provider | null>;
    create(body: any): Promise<import("./entities/providers.entity").Provider>;
    update(id: string, body: any): Promise<import("./entities/providers.entity").Provider>;
    remove(id: string): Promise<import("./entities/providers.entity").Provider>;
    setDefault(id: string): Promise<{
        message: string;
    }>;
}
