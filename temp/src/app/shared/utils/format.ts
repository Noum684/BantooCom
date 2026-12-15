/** Utilitaires d'affichage partagés par les pages ticketing et transactions. */

export const money = (n: number | null | undefined, cur = 'FCFA') =>
  `${(n ?? 0).toLocaleString('fr-FR')} ${cur}`;

export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'purple';
export interface Meta { label: string; color: Tone; icon?: string }

export const EVENT_STATUS: Record<string, Meta> = {
  draft: { label: 'Brouillon', color: 'gray' },
  published: { label: 'En vente', color: 'green' },
  closed: { label: 'Clôturé', color: 'amber' },
  cancelled: { label: 'Annulé', color: 'red' },
};

export const TICKET_STATUS: Record<string, Meta> = {
  reserved: { label: 'Réservé (non payé)', color: 'purple' },
  valid: { label: 'Valide', color: 'green' },
  used: { label: 'Utilisé', color: 'blue' },
  cancelled: { label: 'Annulé', color: 'red' },
  refunded: { label: 'Remboursé', color: 'amber' },
};

export const SCAN_RESULT: Record<string, Meta> = {
  valid: { label: 'Entrée validée', color: 'green', icon: 'check_circle' },
  already_used: { label: 'Déjà utilisé', color: 'amber', icon: 'warning' },
  invalid: { label: 'Code inconnu', color: 'red', icon: 'cancel' },
  cancelled: { label: 'Ticket annulé', color: 'red', icon: 'block' },
  wrong_event: { label: 'Autre évènement', color: 'amber', icon: 'event_busy' },
};

export const PAYMENT_STATUS: Record<string, Meta> = {
  pending: { label: 'En attente', color: 'purple' },
  succeeded: { label: 'Payé', color: 'green' },
  failed: { label: 'Échoué', color: 'red' },
  refunded: { label: 'Remboursé', color: 'amber' },
};

export const COMMISSION_STATUS: Record<string, Meta> = {
  due: { label: 'À payer', color: 'amber' },
  paid: { label: 'Payée', color: 'green' },
  cancelled: { label: 'Annulée', color: 'gray' },
};

export const METHOD_LABELS: Record<string, string> = {
  cash: 'Espèces',
  orange_money: 'Orange Money',
  wave: 'Wave',
  moov_money: 'Moov Money',
  card: 'Carte bancaire',
  cinetpay: 'Paiement en ligne',
  other: 'Autre',
};
export const PAYMENT_METHODS = Object.entries(METHOD_LABELS).map(([value, label]) => ({ value, label }));

/** Message d'erreur lisible depuis une réponse HTTP (gère les tableaux de validation). */
export function apiError(err: any, fallback = 'Une erreur est survenue'): string {
  const m = err?.error?.message;
  return (Array.isArray(m) ? m.join(' · ') : m) || fallback;
}

/** Vrai si l'API refuse parce que l'utilisateur n'a pas encore d'entreprise. */
export const isNoCompany = (err: any) => err?.error?.code === 'NO_COMPANY';

/** ISO → valeur d'un <input type="datetime-local"> (heure locale). */
export function toLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Valeur d'un <input type="datetime-local"> → ISO UTC. */
export const fromLocalInput = (v: string): string => new Date(v).toISOString();

/** « 2026-10-29 » → « 29/10 » */
export const shortDay = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

// ── Espace administrateur ──────────────────────────────────────────
export const PURCHASE_KIND: Record<string, Meta> = {
  sms: { label: 'Pack SMS', color: 'blue', icon: 'sms' },
  whatsapp: { label: 'Pack WhatsApp', color: 'green', icon: 'chat' },
  subscription: { label: 'Abonnement', color: 'purple', icon: 'workspace_premium' },
};

export const PURCHASE_STATUS: Record<string, Meta> = {
  pending: { label: 'En attente', color: 'purple' },
  paid: { label: 'Payé', color: 'green' },
  failed: { label: 'Échoué', color: 'red' },
  cancelled: { label: 'Annulé', color: 'gray' },
};

export const PLAN_LABELS: Record<string, string> = { free: 'Gratuit', starter: 'Starter', business: 'Business', enterprise: 'Enterprise' };

/** Libellés lisibles des actions tracées dans le journal d'audit. */
export const ACTION_LABELS: Record<string, string> = {
  'auth.register': 'Inscription',
  'auth.login': 'Connexion',
  'auth.login_failed': 'Connexion échouée',
  'auth.login_blocked': 'Connexion refusée (compte désactivé)',
  'auth.logout_all': 'Déconnexion de tous les appareils',
  'auth.password_reset_requested': 'Demande de réinitialisation du mot de passe',
  'auth.password_reset': 'Mot de passe réinitialisé',
  'auth.2fa.enabled': 'Double authentification activée',
  'auth.2fa.disabled': 'Double authentification désactivée',
  'campaign.create': 'Campagne créée',
  'campaign.delete': 'Campagne supprimée',
  'campaign.sent': 'Campagne envoyée',
  'campaign.schedule_failed': 'Envoi planifié échoué',
  'communication.sms': 'SMS envoyé',
  'communication.whatsapp': 'WhatsApp envoyé',
  'billing.pack.paid': 'Pack de crédits payé',
  'billing.subscription.paid': 'Abonnement payé',
  'admin.user.suspend': 'Compte suspendu (admin)',
  'admin.user.activate': 'Compte réactivé (admin)',
  'admin.user.plan': 'Plan modifié (admin)',
  'admin.user.promote': 'Promu administrateur',
  'admin.user.demote': 'Droit admin retiré',
  'admin.credits.adjust': 'Crédits ajustés (admin)',
  'admin.purchase.recheck': 'Paiement revérifié (admin)',
};
export const actionLabel = (a: string) => ACTION_LABELS[a] ?? a;
