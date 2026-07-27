import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/landing/landing').then(m => m.Landing), pathMatch: 'full' },

  {
    path: '',
    loadComponent: () => import('./shared/layouts/main-layout/main-layout').then(m => m.MainLayout),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard) },

      // Contacts
      { path: 'contacts', loadComponent: () => import('./pages/contacts/contact-list/contact-list').then(m => m.ContactList) },
      { path: 'contacts/create', loadComponent: () => import('./pages/contacts/contact-create/contact-create').then(m => m.ContactCreate) },
      { path: 'contacts/import', loadComponent: () => import('./pages/contacts/contact-import/contact-import').then(m => m.ContactImport) },
      { path: 'contacts/:id', loadComponent: () => import('./pages/contacts/contact-detail/contact-detail').then(m => m.ContactDetail) },

      // Groupes
      { path: 'groups', loadComponent: () => import('./pages/groups/group-list/group-list').then(m => m.GroupList) },
      { path: 'groups/:id', redirectTo: 'groups/:id/contacts' },
      { path: 'groups/:id/contacts', loadComponent: () => import('./pages/groups/groups-contacts/groups-contacts').then(m => m.GroupsContacts) },

      // Campagnes
      { path: 'campaigns', loadComponent: () => import('./pages/campagns/campagn-list/campagn-list').then(m => m.CampagnList) },
      { path: 'campaigns/create', loadComponent: () => import('./pages/campagns/campagn-create/campagn-create').then(m => m.CampagnCreate) },
      { path: 'campaigns/:id', loadComponent: () => import('./pages/campagns/campagn-detail/campagn-detail').then(m => m.CampagnDetail) },
      { path: 'campaigns/:id/scheduler', loadComponent: () => import('./pages/campagns/campagn-scheduler/campagn-scheduler').then(m => m.CampagnScheduler) },

      // Templates
      { path: 'templates', loadComponent: () => import('./pages/templates/template-list/template-list').then(m => m.TemplateList) },
      { path: 'templates/create', loadComponent: () => import('./pages/templates/template-create/template-create').then(m => m.TemplateCreate) },
      { path: 'templates/:id', loadComponent: () => import('./pages/templates/template-preview/template-preview').then(m => m.TemplatePreview) },

      { path: 'messages', loadComponent: () => import('./pages/messages/message-list/message-list').then(m => m.MessageList), title: 'Messages — Bantoo' },
      { path: 'communication', loadComponent: () => import('./pages/communication/communication').then(m => m.Communication), title: 'Communication rapide — Bantoo' },
      { path: 'analytics', loadComponent: () => import('./pages/analytics/overview/overview').then(m => m.Overview), title: 'Analytics — Bantoo' },
      { path: 'analytics/campagns', loadComponent: () => import('./pages/analytics/campagn-stats/campagn-stats').then(m => m.CampagnStats), title: 'Performance des campagnes — Bantoo' },
      { path: 'analytics/providers', loadComponent: () => import('./pages/analytics/provider-stats/provider-stats').then(m => m.ProviderStats), title: 'Performance des fournisseurs — Bantoo' },
      { path: 'analytics/reports', loadComponent: () => import('./pages/analytics/repots/repots').then(m => m.Repots), title: 'Rapports — Bantoo' },

      // Paramètres
      { path: 'settings', redirectTo: 'settings/profile', pathMatch: 'full' },
      { path: 'settings/profile', loadComponent: () => import('./pages/settings/profile/profile').then(m => m.Profile), title: 'Mon profil — Bantoo' },
      { path: 'settings/security', loadComponent: () => import('./pages/settings/security/security').then(m => m.Security), title: 'Sécurité — Bantoo' },
      { path: 'settings/preferences', loadComponent: () => import('./pages/settings/preferences/preferences').then(m => m.Preferences), title: 'Préférences — Bantoo' },
      { path: 'settings/company', loadComponent: () => import('./pages/settings/compagny/compagny').then(m => m.Compagny), title: 'Entreprise — Bantoo' },
    ],
  },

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

  { path: '**', redirectTo: '' },
];
