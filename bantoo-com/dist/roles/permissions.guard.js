"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionsGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const permissions_decorator_1 = require("./permissions.decorator");
const permissions_service_1 = require("./permissions.service");
const ACTION = { GET: 'read', HEAD: 'read', POST: 'write', PUT: 'write', PATCH: 'write', DELETE: 'delete' };
let PermissionsGuard = class PermissionsGuard {
    constructor(reflector, permissions) {
        this.reflector = reflector;
        this.permissions = permissions;
    }
    async canActivate(ctx) {
        const targets = [ctx.getHandler(), ctx.getClass()];
        let needed = this.reflector.getAllAndOverride(permissions_decorator_1.PERMISSION_KEY, targets);
        if (!needed) {
            const resource = this.reflector.getAllAndOverride(permissions_decorator_1.RESOURCE_KEY, targets);
            if (!resource)
                return true;
            const method = ctx.switchToHttp().getRequest().method;
            needed = `${resource}:${ACTION[method] ?? 'write'}`;
        }
        const userId = ctx.switchToHttp().getRequest().user?.userId;
        if (!userId)
            throw new common_1.UnauthorizedException();
        const access = await this.permissions.resolve(userId);
        if (access.full || access.permissions.includes(needed))
            return true;
        throw new common_1.ForbiddenException(`Permission requise : ${needed}`);
    }
};
exports.PermissionsGuard = PermissionsGuard;
exports.PermissionsGuard = PermissionsGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector, permissions_service_1.PermissionsService])
], PermissionsGuard);
//# sourceMappingURL=permissions.guard.js.map