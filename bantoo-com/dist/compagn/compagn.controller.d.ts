import { CampagnsService } from './compagn.service';
import { CreateCampagnDto } from './dto/create-campagn.dto';
import { UpdateCampagnDto } from './dto/update-campagn.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class CampagnsController {
    private readonly service;
    constructor(service: CampagnsService);
    create(req: AuthReq, body: CreateCampagnDto): Promise<import("./entities/compagn.entity").Campagn>;
    findAll(req: AuthReq): Promise<import("./entities/compagn.entity").Campagn[]>;
    findOne(req: AuthReq, id: string): Promise<import("./entities/compagn.entity").Campagn>;
    update(req: AuthReq, id: string, dto: UpdateCampagnDto): Promise<import("./entities/compagn.entity").Campagn>;
    remove(req: AuthReq, id: string): Promise<import("./entities/compagn.entity").Campagn>;
    send(req: AuthReq, id: string): Promise<{
        sent: number;
        failed: number;
        blocked: number;
        total: number;
        reachable: number;
        campagnId: string;
    }>;
}
export {};
