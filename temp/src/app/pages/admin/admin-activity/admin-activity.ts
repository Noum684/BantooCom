import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ActivityItem, AdminService } from '../../../core/services/admin';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { actionLabel, apiError } from '../../../shared/utils/format';
import { ADMIN_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-admin-activity',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs],
  templateUrl: './admin-activity.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class AdminActivity implements OnInit {
  private svc = inject(AdminService);

  tabs = ADMIN_TABS;
  label = actionLabel;

  items = signal<ActivityItem[]>([]);
  actions = signal<string[]>([]);
  total = signal(0);
  loading = signal(true);
  error = signal('');

  q = ''; action = ''; from = ''; to = '';
  page = 1;
  readonly limit = 30;
  private timer?: ReturnType<typeof setTimeout>;

  get pages() { return Math.max(1, Math.ceil(this.total() / this.limit)); }

  ngOnInit() {
    this.svc.activityActions().subscribe({ next: (a) => this.actions.set(a), error: () => {} });
    this.load();
  }

  onSearch() { clearTimeout(this.timer); this.timer = setTimeout(() => this.onFilter(), 300); }
  onFilter() { this.page = 1; this.load(); }
  go(p: number) { this.page = Math.min(Math.max(1, p), this.pages); this.load(); }

  load() {
    this.loading.set(true); this.error.set('');
    this.svc.activity({ q: this.q, action: this.action, from: this.from, to: this.to, page: this.page, limit: this.limit }).subscribe({
      next: (r) => { this.items.set(r.items); this.total.set(r.total); this.loading.set(false); },
      error: (e) => { this.error.set(apiError(e)); this.loading.set(false); },
    });
  }

  /** Résumé court des métadonnées (jamais de données sensibles : l'audit n'en contient pas). */
  detail(a: ActivityItem): string {
    const m = a.meta ?? {};
    return Object.entries(m).filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object')
      .map(([k, v]) => `${k}: ${v}`).join(' · ');
  }

  tone(action: string) {
    if (action.includes('failed') || action.includes('suspend') || action.includes('delete') || action.includes('blocked')) return 'red';
    if (action.startsWith('admin.')) return 'purple';
    if (action.startsWith('billing.')) return 'green';
    if (action.startsWith('campaign.') || action.startsWith('communication.')) return 'blue';
    return 'gray';
  }
}
