/**
 * Catalogue des permissions : défini dans le CODE, car une permission n'a d'effet que si une route la vérifie.
 * Format « ressource:action ». Pour en ajouter une : l'ajouter ici, puis la vérifier sur la route
 * avec @RequirePermission('ressource:action') (ou @Resource('ressource') sur le contrôleur).
 */
export const PERMISSION_GROUPS: { module: string; label: string; actions: { action: string; label: string }[] }[] = [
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

export const ALL_PERMISSIONS: string[] = PERMISSION_GROUPS.flatMap((g) => g.actions.map((a) => `${g.module}:${a.action}`));

export const PERMISSION_CATALOG = PERMISSION_GROUPS.flatMap((g) =>
  g.actions.map((a) => ({ key: `${g.module}:${a.action}`, module: g.module, moduleLabel: g.label, action: a.action, label: a.label })),
);

const READ_ONLY = ['contacts:read', 'groups:read', 'campaigns:read', 'templates:read', 'messages:read', 'analytics:read'];

/** Rôles système fournis à toutes les entreprises (lecture seule, non modifiables). */
export const SYSTEM_ROLES: { name: string; description: string; permissions: string[] }[] = [
  { name: 'Admin', description: 'Accès complet', permissions: ALL_PERMISSIONS },
  {
    name: 'Manager', description: 'Gestion des campagnes, contacts et modèles',
    permissions: [...READ_ONLY, 'contacts:write', 'groups:write', 'campaigns:write', 'campaigns:send', 'templates:write', 'billing:read'],
  },
  { name: 'Viewer', description: 'Lecture seule', permissions: READ_ONLY },
];

/**
 * Un MEMBRE d'entreprise sans rôle attribué garde l'accès complet à ses données (comportement d'origine :
 * rien ne casse pour les équipes existantes). Mettre `false` pour qu'il n'ait AUCUN accès tant qu'aucun rôle n'est attribué.
 */
export const MEMBER_WITHOUT_ROLE_HAS_FULL_ACCESS = true;
