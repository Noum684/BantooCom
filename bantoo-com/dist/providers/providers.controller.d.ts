import { ProvidersService } from './providers.service';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class ProvidersController {
    private providersService;
    constructor(providersService: ProvidersService);
    create(req: AuthReq, body: {
        name: string;
        apiKey: string;
        type: string;
    }): Promise<import("./entities/providers.entity").Provider>;
    findAll(req: AuthReq): Promise<import("./entities/providers.entity").Provider[]>;
    findOne(req: AuthReq, id: string): Promise<import("./entities/providers.entity").Provider>;
    update(req: AuthReq, id: string, body: {
        name?: string;
        apiKey?: string;
        type?: string;
    }): Promise<import("./entities/providers.entity").Provider>;
    remove(req: AuthReq, id: string): Promise<import("./entities/providers.entity").Provider>;
}
export {};
