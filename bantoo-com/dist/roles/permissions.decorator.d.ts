export declare const RESOURCE_KEY = "rbac:resource";
export declare const PERMISSION_KEY = "rbac:permission";
export declare const Resource: (name: string) => import("@nestjs/common").CustomDecorator<string>;
export declare const RequirePermission: (permission: string) => import("@nestjs/common").CustomDecorator<string>;
