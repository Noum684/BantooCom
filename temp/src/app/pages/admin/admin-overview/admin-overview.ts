import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminOverview as Overview, AdminService } from '../../../core/services/admin';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { StatsCard } from '../../../shared/components/stats-card/stats-card';
import { ChartsCard } from '../../../shared/components/charts-card/charts-card';
import { PLAN_LABELS, PURCHASE_KIND, PURCHASE_STATUS, apiError, money, shortDay } from '../../../shared/utils/format';
import { ADMIN_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-admin-overview',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs, StatsCard, ChartsCard],
  templateUrl: './admin-overview.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class AdminOverview implements OnInit {
  private svc = inject(AdminService);

  tabs = ADMIN_TABS;
  money = money;
  KIND = PURCHASE_KIND;
  STATUS = PURCHASE_STATUS;
  PLAN = PLAN_LABELS;

  data = signal<Overview | null>(null);
  loading = signal(true);
  error = signal('');
  days = 30;

  categories = computed(() => (this.data()?.daily ?? []).map((d) => shortDay(d.day)));
  usersSeries = computed(() => [{ name: 'Nouveaux inscrits', data: (this.data()?.daily ?? []).map((d) => d.newUsers) }]);
  revenueSeries = computed(() => [{ name: 'Revenus (FCFA)', data: (this.data()?.daily ?? []).map((d) => d.revenue) }]);
  messagesSeries = computed(() => [{ name: 'Messages envoyés', data: (this.data()?.daily ?? []).map((d) => d.messagesSent) }]);
  kindLabels = computed(() => (this.data()?.revenueByKind ?? []).map((r) => PURCHASE_KIND[r.kind]?.label ?? r.kind));
  kindSeries = computed(() => (this.data()?.revenueByKind ?? []).map((r) => r.total));
  planLabels = computed(() => (this.data()?.byPlan ?? []).map((p) => PLAN_LABELS[p.plan] ?? p.plan));
  planSeries = computed(() => (this.data()?.byPlan ?? []).map((p) => p.count));

  kind(k: 'sms' | 'whatsapp' | 'subscription') { return this.data()?.revenueByKind.find((r) => r.kind === k); }
  deliveryRate = computed(() => {
    const m = this.data()?.messages;
    const done = (m?.sent ?? 0) + (m?.failed ?? 0);
    return done ? Math.round(((m?.sent ?? 0) / done) * 100) : null;
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true); this.error.set('');
    this.svc.overview(this.days).subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: (e) => { this.error.set(apiError(e, 'Impossible de charger les statistiques')); this.loading.set(false); },
    });
  }
}
