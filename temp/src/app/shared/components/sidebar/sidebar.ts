import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Auth } from '../../../core/services/auth';
import { LayoutService } from '../../../core/services/layout';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';

interface NavItem {
  labelKey: string;
  icon: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  layout = inject(LayoutService);
  private auth = inject(Auth);

  navItems: NavItem[] = [
    { labelKey: 'sidebar.dashboard', icon: 'dashboard', route: '/dashboard' },
    { labelKey: 'sidebar.contacts', icon: 'contacts', route: '/contacts' },
    { labelKey: 'sidebar.groups', icon: 'group', route: '/groups' },
    { labelKey: 'sidebar.campaigns', icon: 'campaign', route: '/campaigns' },
    { labelKey: 'sidebar.templates', icon: 'description', route: '/templates' },
    { labelKey: 'sidebar.messages', icon: 'message', route: '/messages' },
    { labelKey: 'sidebar.communication', icon: 'forum', route: '/communication' },
    { labelKey: 'sidebar.analytics', icon: 'bar_chart', route: '/analytics' },
    { labelKey: 'sidebar.ticketing', icon: 'confirmation_number', route: '/ticketing' },
    { labelKey: 'sidebar.transactions', icon: 'payment', route: '/transactions' },
    { labelKey: 'sidebar.settings', icon: 'settings', route: '/settings' },
  ];

  get collapsed() {
    return this.layout.collapsed();
  }
  toggle() {
    this.layout.toggleSidebar();
  }
  logout() {
    this.auth.logout();
  }

  get user() {
    return this.auth.currentUser();
  }
}
