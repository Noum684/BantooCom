import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  // ── Public ───────────────────────────────────────────────
  { path: '', loadComponent: () => import('./pages/landing/landing').then(m => m.Landing), pathMatch: 'full' },

  // Pages publiques (sans compte) : achat de tickets et suivi de commande
  { path: 'e/:id', loadComponent: () => import('./pages/public/event-public/event-public').then(m => m.EventPublic) },
  { path: 'order/:id', loadComponent: () => import('./pages/public/order-status/order-status').then(m => m.OrderStatus) },
  { path: 'legal/privacy', loadComponent: () => import('./pages/legal/privacy/privacy').then(m => m.Privacy) },
  { path: 'legal/terms', loadComponent: () => import('./pages/legal/terms/terms').then(m => m.Terms) },
  { path: 'legal/legal-notice', loadComponent: () => import('./pages/legal/legal-notice/legal-notice').then(m => m.LegalNotice) },
  { path: 'legal/cookies', loadComponent: () => import('./pages/legal/cookies/cookies').then(m => m.Cookies) },
  { path: 'auth/google/success', loadComponent: () => import('./pages/auth/google-callback/google-callback').then(m => m.GoogleCallback) },

  // ── Auth (non connecté) ───────────────────────────────────
  {
    path: '',
    loadComponent: () => import('./shared/layouts/auth-layout/auth-layout').then(m => m.AuthLayout),
    canActivate: [guestGuard],
    children: [
      { path: 'login', loadComponent: () => import('./pages/auth/login/login').then(m => m.Login) },
      { path: 'register', loadComponent: () => import('./pages/auth/register/register').then(m => m.Register) },
      { path: 'forgot-password', loadComponent: () => import('./pages/auth/forgot-password/forgot-password').then(m => m.ForgotPassword) },
      { path: 'reset-password', loadComponent: () => import('./pages/auth/reset-password/reset-password').then(m => m.ResetPassword) },
    ],
  },

  // ── App (connecté) ────────────────────────────────────────
  {
    path: '',
    loadComponent: () => import('./shared/layouts/main-layout/main-layout').then(m => m.MainLayout),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard) },

      // Contacts (avec consentement)
      { path: 'contacts', loadComponent: () => import('./pages/contacts/contact-list/contact-list').then(m => m.ContactList) },
      { path: 'contacts/create', loadComponent: () => import('./pages/contacts/contact-create/contact-create').then(m => m.ContactCreate) },
      { path: 'contacts/import', loadComponent: () => import('./pages/contacts/contact-import/contact-import').then(m => m.ContactImport) },
      { path: 'contacts/:id', loadComponent: () => import('./pages/contacts/contact-detail/contact-detail').then(m => m.ContactDetail) },

      // Groupes
      { path: 'groups', loadComponent: () => import('./pages/groups/group-list/group-list').then(m => m.GroupList) },
      { path: 'groups/create', loadComponent: () => import('./pages/groups/group-create/group-create').then(m => m.GroupCreate) },
      { path: 'groups/:id', loadComponent: () => import('./pages/groups/group-detail/group-detail').then(m => m.GroupDetail) },
      { path: 'groups/:id/contacts', loadComponent: () => import('./pages/groups/groups-contacts/groups-contacts').then(m => m.GroupsContacts) },

      // Campagnes
      { path: 'campagns', loadComponent: () => import('./pages/campagns/campagn-list/campagn-list').then(m => m.CampagnList) },
      { path: 'campagns/create', loadComponent: () => import('./pages/campagns/campagn-create/campagn-create').then(m => m.CampagnCreate) },
      { path: 'campagns/:id', loadComponent: () => import('./pages/campagns/campagn-detail/campagn-detail').then(m => m.CampagnDetail) },
      { path: 'campagns/:id/scheduler', loadComponent: () => import('./pages/campagns/campagn-scheduler/campagn-scheduler').then(m => m.CampagnScheduler) },

      // Templates
      { path: 'templates', loadComponent: () => import('./pages/templates/template-list/template-list').then(m => m.TemplateList) },
      { path: 'templates/create', loadComponent: () => import('./pages/templates/template-create/template-create').then(m => m.TemplateCreate) },
      { path: 'templates/:id', loadComponent: () => import('./pages/templates/template-preview/template-preview').then(m => m.TemplatePreview) },

      // Messages & Communication
      { path: 'messages', loadComponent: () => import('./pages/messages/message-list/message-list').then(m => m.MessageList) },
      { path: 'communication', loadComponent: () => import('./pages/communication/communication').then(m => m.Communication) },

      // Analytics
      { path: 'analytics', loadComponent: () => import('./pages/analytics/overview/overview').then(m => m.Overview) },
      { path: 'analytics/campagns', loadComponent: () => import('./pages/analytics/campagn-stats/campagn-stats').then(m => m.CampagnStats) },
      { path: 'analytics/providers', loadComponent: () => import('./pages/analytics/provider-stats/provider-stats').then(m => m.ProviderStats) },
      { path: 'analytics/reports', loadComponent: () => import('./pages/analytics/repots/repots').then(m => m.Repots) },

      // Providers
      { path: 'providers', loadComponent: () => import('./pages/providers/provider-list/provider-list').then(m => m.ProviderList) },
      { path: 'providers/create', loadComponent: () => import('./pages/providers/provider-create/provider-create').then(m => m.ProviderCreate) },

      // Rôles & Permissions
      { path: 'roles', loadComponent: () => import('./pages/roles/role-list/role-list').then(m => m.RoleList) },
      { path: 'roles/:id', loadComponent: () => import('./pages/roles/role-detail/role-detail').then(m => m.RoleDetail) },
      { path: 'permissions', loadComponent: () => import('./pages/permissions/permission-list/permission-list').then(m => m.PermissionList) },
      { path: 'permissions/create', loadComponent: () => import('./pages/permissions/permission-create/permission-create').then(m => m.PermissionCreate) },

      // Utilisateurs
      { path: 'users', loadComponent: () => import('./pages/users/user-list/user-list').then(m => m.UserList) },
      { path: 'users/create', loadComponent: () => import('./pages/users/user-create/user-create').then(m => m.UserCreate) },
      { path: 'users/:id', loadComponent: () => import('./pages/users/user-detail/user-detail').then(m => m.UserDetail) },
      { path: 'users/:id/edit', loadComponent: () => import('./pages/users/user-edit/user-edit').then(m => m.UserEdit) },

      // Settings
      { path: 'settings/company/create', loadComponent: () => import('./pages/settings/company-create/company-create').then(m => m.CompanyCreate) },
      { path: 'settings/company', loadComponent: () => import('./pages/settings/compagny/compagny').then(m => m.Compagny) },

      // Ticketing
      { path: 'ticketing', loadComponent: () => import('./pages/ticketing/events/event-list/event-list').then(m => m.EventList) },
      { path: 'ticketing/events/create', loadComponent: () => import('./pages/ticketing/events/event-create/event-create').then(m => m.EventCreate) },
      { path: 'ticketing/events/:id/edit', loadComponent: () => import('./pages/ticketing/events/event-create/event-create').then(m => m.EventCreate) },
      { path: 'ticketing/tickets', loadComponent: () => import('./pages/ticketing/tickets/ticket-list/ticket-list').then(m => m.TicketList) },
      { path: 'ticketing/tickets/:id', loadComponent: () => import('./pages/ticketing/tickets/ticket-detail/ticket-detail').then(m => m.TicketDetail) },
      { path: 'ticketing/scans', loadComponent: () => import('./pages/ticketing/scans/scan-list/scan-list').then(m => m.ScanList) },
      { path: 'ticketing/stats', loadComponent: () => import('./pages/ticketing/stats/ticket-stats/ticket-stats').then(m => m.TicketStatsPage) },

      // Transactions
      { path: 'transactions', loadComponent: () => import('./pages/transactions/payment-list/payment-list').then(m => m.PaymentList) },
      { path: 'transactions/payments/:id', loadComponent: () => import('./pages/transactions/payment-detail/payment-detail').then(m => m.PaymentDetail) },
      { path: 'transactions/merchants', loadComponent: () => import('./pages/transactions/marchant-list/marchant-list').then(m => m.MarchantList) },
      { path: 'transactions/merchants/:id', loadComponent: () => import('./pages/transactions/marchant-detail/marchant-detail').then(m => m.MarchantDetail) },
      { path: 'transactions/commissions', loadComponent: () => import('./pages/transactions/commission-list/commission-list').then(m => m.CommissionList) },
      { path: 'transactions/refunds', loadComponent: () => import('./pages/transactions/refunt-list/refunt-list').then(m => m.RefuntList) },
      { path: 'settings/profile', loadComponent: () => import('./pages/settings/profile/profile').then(m => m.Profile) },
      { path: 'settings/security', loadComponent: () => import('./pages/settings/security/security').then(m => m.Security) },
      { path: 'settings/preferences', loadComponent: () => import('./pages/settings/preferences/preferences').then(m => m.Preferences) },
      // Billing
      { path: 'billing', loadComponent: () => import('./pages/billing/billing').then(m => m.Billing) },
    ],
  },

  // Anciennes adresses « /campaigns… » (avec « ai ») encore utilisées par plusieurs liens :
  // la vraie route s'appelle « campagns ». Sans ces alias, ces liens tombaient sur la landing.
  { path: 'campaigns', redirectTo: 'campagns', pathMatch: 'full' },
  { path: 'campaigns/create', redirectTo: 'campagns/create', pathMatch: 'full' },
  { path: 'campaigns/:id/scheduler', redirectTo: 'campagns/:id/scheduler', pathMatch: 'full' },
  { path: 'campaigns/:id', redirectTo: 'campagns/:id', pathMatch: 'full' },
  { path: 'analytics/campaigns', redirectTo: 'analytics/campagns', pathMatch: 'full' },

  { path: '**', redirectTo: '' },
];
