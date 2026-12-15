import { SetMetadata } from '@nestjs/common';

export const RESOURCE_KEY = 'rbac:resource';
export const PERMISSION_KEY = 'rbac:permission';

/**
 * Sur un contrôleur : toutes ses routes exigent « ressource:action », l'action étant déduite de la méthode HTTP
 * (GET → read, POST/PUT/PATCH → write, DELETE → delete).
 */
export const Resource = (name: string) => SetMetadata(RESOURCE_KEY, name);

/** Sur une route : exige exactement cette permission (prioritaire sur @Resource). */
export const RequirePermission = (permission: string) => SetMetadata(PERMISSION_KEY, permission);
