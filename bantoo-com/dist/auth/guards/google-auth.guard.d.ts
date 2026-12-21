import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
declare const GoogleAuthGuard_base: import("@nestjs/passport").Type<import("@nestjs/passport").IAuthGuard>;
export declare class GoogleAuthGuard extends GoogleAuthGuard_base {
    private readonly config;
    constructor(config: ConfigService);
    canActivate(ctx: ExecutionContext): boolean | Promise<boolean> | import("rxjs").Observable<boolean>;
    handleRequest(_err: unknown, user: any): any;
}
export {};
