"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MEMBER_WITHOUT_ROLE_HAS_FULL_ACCESS = exports.SYSTEM_ROLES = exports.PERMISSION_CATALOG = exports.ALL_PERMISSIONS = exports.PERMISSION_GROUPS = void 0;
exports.PERMISSION_GROUPS = [
    { module: 'contacts', label: 'Contacts', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Créer / modifier / importer' }, { action: 'delete', label: 'Supprimer' }] },
    { module: 'groups', label: 'Groupes', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Créer / modifier' }, { action: 'delete', label: 'Supprimer' }] },
    { module: 'campaigns', label: 'Campagnes', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Créer / modifier / planifier' }, { action: 'delete', label: 'Supprimer' }, { action: 'send', label: 'Envoyer (consomme des crédits)' }] },
    { module: 'templates', label: 'Modèles', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Créer / modifier' }, { action: 'delete', label: 'Supprimer' }] },
    { module: 'messages', label: 'Messages', actions: [{ action: 'read', label: 'Voir' }, { action: 'delete', label: 'Supprimer' }] },
    { module: 'providers', label: 'Fournisseurs', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Configurer' }] },
    { module: 'analytics', label: 'Statistiques', actions: [{ action: 'read', label: 'Voir' }] },
    { module: 'billing', label: 'Facturation', actions: [{ action: 'read', label: 'Voir crédits et factures' }, { action: 'write', label: 'Acheter crédits / abonnement' }] },
    { module: 'settings', label: 'Paramètres', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Modifier' }] },
    { module: 'users', label: 'Équipe', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Gérer les membres' }] },
    { module: 'roles', label: 'Rôles', actions: [{ action: 'read', label: 'Voir' }, { action: 'write', label: 'Créer / modifier / attribuer' }] },
];
exports.ALL_PERMISSIONS = exports.PERMISSION_GROUPS.flatMap((g) => g.actions.map((a) => `${g.module}:${a.action}`));
exports.PERMISSION_CATALOG = exports.PERMISSION_GROUPS.flatMap((g) => g.actions.map((a) => ({ key: `${g.module}:${a.action}`, module: g.module, moduleLabel: g.label, action: a.action, label: a.label })));
const READ_ONLY = ['contacts:read', 'groups:read', 'campaigns:read', 'templates:read', 'messages:read', 'analytics:read'];
exports.SYSTEM_ROLES = [
    { name: 'Admin', description: 'Accès complet', permissions: exports.ALL_PERMISSIONS },
    {
        name: 'Manager', description: 'Gestion des campagnes, contacts et modèles',
        permissions: [...READ_ONLY, 'contacts:write', 'groups:write', 'campaigns:write', 'campaigns:send', 'templates:write', 'billing:read'],
    },
    { name: 'Viewer', description: 'Lecture seule', permissions: READ_ONLY },
];
exports.MEMBER_WITHOUT_ROLE_HAS_FULL_ACCESS = true;
//# sourceMappingURL=permissions.catalog.js.map