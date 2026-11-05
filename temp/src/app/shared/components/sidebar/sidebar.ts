import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';
import { Auth } from '../../../core/services/auth';
import { LayoutService } from '../../../core/services/layout';
import { SettingsService } from '../../../core/services/setting';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';

interface NavItem {
  labelKey: string;
  icon: string;
  route: string;
  /** Préfixe d'URL qui garde l'entrée active (par défaut : la route elle-même). */
  match?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  layout = inject(LayoutService);
  private auth = inject(Auth);
  private router = inject(Router);
  private settings = inject(SettingsService);

  groups: NavGroup[] = [
    {
      title: 'Principal',
      items: [
        { labelKey: 'sidebar.dashboard', icon: 'space_dashboard', route: '/dashboard' },
        { labelKey: 'sidebar.contacts', icon: 'contacts', route: '/contacts' },
        { labelKey: 'sidebar.groups', icon: 'groups', route: '/groups' },
      ],
    },
    {
      title: 'Messagerie',
      items: [
        { labelKey: 'sidebar.campaigns', icon: 'campaign', route: '/campagns' },
        { labelKey: 'sidebar.templates', icon: 'description', route: '/templates' },
        { labelKey: 'sidebar.messages', icon: 'forum', route: '/messages' },
        { labelKey: 'sidebar.communication', icon: 'send', route: '/communication' },
        { labelKey: 'sidebar.analytics', icon: 'insights', route: '/analytics' },
      ],
    },
    {
      title: 'Business',
      items: [
        { labelKey: 'sidebar.ticketing', icon: 'confirmation_number', route: '/ticketing' },
        { labelKey: 'sidebar.transactions', icon: 'payments', route: '/transactions' },
        { labelKey: 'sidebar.billing', icon: 'account_balance_wallet', route: '/billing' },
      ],
    },
  ];

  settingsItem: NavItem = { labelKey: 'sidebar.settings', icon: 'settings', route: '/settings/profile', match: '/settings' };

  /** Barre réduite (icônes seules) : jamais dans le tiroir mobile. */
  rail = computed(() => this.layout.collapsed() && !this.layout.isMobile());

  private url = toSignal(
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), map((e) => e.urlAfterRedirects)),
    { initialValue: this.router.url },
  );

  user = this.auth.currentUser;
  company = signal<{ name: string; role: 'ADMIN' | 'MEMBER' } | null>(null);

  initial = computed(() => (this.user()?.name?.trim()[0] ?? '?').toUpperCase());
  roleLabel = computed(() => {
    const c = this.company();
    return c ? (c.role === 'ADMIN' ? 'Administrateur' : 'Membre') : 'Compte personnel';
  });

  constructor() {
    this.settings.getCompany().subscribe({
      next: (c) => this.company.set({ name: c.companyName, role: c.role }),
      error: () => this.company.set(null),
    });
  }

  isActive(item: NavItem): boolean {
    const prefix = item.match ?? item.route;
    const u = this.url();
    return u === prefix || u.startsWith(prefix + '/') || u.startsWith(prefix + '?');
  }

  logout() {
    this.auth.logout();
  }
}
