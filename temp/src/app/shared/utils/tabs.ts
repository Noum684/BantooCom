import { SectionTab } from '../components/section-tabs/section-tabs';

export const TICKETING_TABS: SectionTab[] = [
  { label: 'Évènements', icon: 'event', route: '/ticketing', exact: true },
  { label: 'Tickets', icon: 'confirmation_number', route: '/ticketing/tickets' },
  { label: 'Scans', icon: 'qr_code_scanner', route: '/ticketing/scans' },
  { label: 'Statistiques', icon: 'insights', route: '/ticketing/stats' },
];

export const TRANSACTIONS_TABS: SectionTab[] = [
  { label: 'Paiements', icon: 'payments', route: '/transactions', exact: true },
  { label: 'Marchands', icon: 'storefront', route: '/transactions/merchants' },
  { label: 'Commissions', icon: 'percent', route: '/transactions/commissions' },
  { label: 'Remboursements', icon: 'undo', route: '/transactions/refunds' },
];
