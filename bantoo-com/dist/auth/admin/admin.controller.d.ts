import { Request } from 'express';
import { AdminService } from './admin.service';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class AdminController {
    private service;
    constructor(service: AdminService);
    getDashboard(): Promise<{
        users: number;
        campagns: number;
        messages: number;
        contacts: number;
        templates: number;
        messagesSent: number;
        messagesPending: number;
        messagesFailed: number;
        campagnsSent: number;
        campagnsDraft: number;
        campagnsScheduled: number;
    }>;
    getMyStats(req: AuthReq): Promise<{
        campagns: number;
        messages: number;
        contacts: number;
        templates: number;
        messagesSent: number;
        messagesPending: number;
        messagesFailed: number;
        campagnsSent: number;
        campagnsScheduled: number;
    }>;
}
export {};
