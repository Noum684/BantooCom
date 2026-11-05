"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitGuard = void 0;
const common_1 = require("@nestjs/common");
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 8;
let RateLimitGuard = class RateLimitGuard {
    constructor() {
        this.hits = new Map();
    }
    canActivate(ctx) {
        const req = ctx.switchToHttp().getRequest();
        const key = `${req.ip}:${req.route?.path ?? req.path}`;
        const now = Date.now();
        const recent = (this.hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
        if (recent.length >= MAX_HITS) {
            throw new common_1.HttpException('Trop de tentatives, réessayez dans quelques minutes', common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        recent.push(now);
        this.hits.set(key, recent);
        if (this.hits.size > 5000) {
            for (const [k, v] of this.hits)
                if (!v.some((t) => now - t < WINDOW_MS))
                    this.hits.delete(k);
        }
        return true;
    }
};
exports.RateLimitGuard = RateLimitGuard;
exports.RateLimitGuard = RateLimitGuard = __decorate([
    (0, common_1.Injectable)()
], RateLimitGuard);
//# sourceMappingURL=rate-limit.guard.js.map