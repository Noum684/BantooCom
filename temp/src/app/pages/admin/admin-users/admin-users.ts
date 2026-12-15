import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService, AdminUser } from '../../../core/services/admin';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { PLAN_LABELS, apiError, money } from '../../../shared/utils/format';
import { ADMIN_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-admin-users',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs],
  templateUrl: './admin-users.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class AdminUsers implements OnInit {
  private svc = inject(AdminService);

  tabs = ADMIN_TABS;
  money = money;
  PLAN = PLAN_LABELS;
  PLANS = Object.entries(PLAN_LABELS).map(([value, label]) => ({ value, label }));

  items = signal<AdminUser[]>([]);
  total = signal(0);
  loading = signal(true);
  error = signal('');

  q = ''; status = ''; plan = ''; sort = 'recent';
  page = 1;
  readonly limit = 20;
  private timer?: ReturnType<typeof setTimeout>;

  get pages() { return Math.max(1, Math.ceil(this.total() / this.limit)); }

  ngOnInit() { this.load(); }

  onSearch() { clearTimeout(this.timer); this.timer = setTimeout(() => this.onFilter(), 300); }
  onFilter() { this.page = 1; this.load(); }
  go(p: number) { this.page = Math.min(Math.max(1, p), this.pages); this.load(); }

  load() {
    this.loading.set(true); this.error.set('');
    this.svc.users({ q: this.q, status: this.status, plan: this.plan, sort: this.sort, page: this.page, limit: this.limit }).subscribe({
      next: (r) => { this.items.set(r.items); this.total.set(r.total); this.loading.set(false); },
      error: (e) => { this.error.set(apiError(e)); this.loading.set(false); },
    });
  }
}
