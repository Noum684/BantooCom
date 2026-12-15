"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequirePermission = exports.Resource = exports.PERMISSION_KEY = exports.RESOURCE_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.RESOURCE_KEY = 'rbac:resource';
exports.PERMISSION_KEY = 'rbac:permission';
const Resource = (name) => (0, common_1.SetMetadata)(exports.RESOURCE_KEY, name);
exports.Resource = Resource;
const RequirePermission = (permission) => (0, common_1.SetMetadata)(exports.PERMISSION_KEY, permission);
exports.RequirePermission = RequirePermission;
//# sourceMappingURL=permissions.decorator.js.map