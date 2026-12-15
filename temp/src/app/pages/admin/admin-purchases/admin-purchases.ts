import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService, Purchase, PurchasePage } from '../../../core/services/admin';
import { ToastService } from '../../../core/services/toast';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { StatsCard } from '../../../shared/components/stats-card/stats-card';
import { METHOD_LABELS, PLAN_LABELS, PURCHASE_KIND, PURCHASE_STATUS, apiError, money } from '../../../shared/utils/format';
import { ADMIN_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-admin-purchases',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs, StatsCard],
  templateUrl: './admin-purchases.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class AdminPurchases implements OnInit {
  private svc = inject(AdminService);
  private toast = inject(ToastService);

  tabs = ADMIN_TABS;
  money = money;
  KIND = PURCHASE_KIND;
  STATUS = PURCHASE_STATUS;
  PLAN = PLAN_LABELS;
  METHOD = METHOD_LABELS;

  items = signal<Purchase[]>([]);
  total = signal(0);
  summary = signal<PurchasePage['summary'] | null>(null);
  loading = signal(true);
  exporting = signal(false);
  rechecking = signal<string | null>(null);
  error = signal('');

  q = ''; type = ''; status = ''; from = ''; to = '';
  page = 1;
  readonly limit = 20;
  private timer?: ReturnType<typeof setTimeout>;

  get pages() { return Math.max(1, Math.ceil(this.total() / this.limit)); }
  private filters() { return { q: this.q, type: this.type, status: this.status, from: this.from, to: this.to }; }

  ngOnInit() { this.load(); }
  onSearch() { clearTimeout(this.timer); this.timer = setTimeout(() => this.onFilter(), 300); }
  onFilter() { this.page = 1; this.load(); }
  go(p: number) { this.page = Math.min(Math.max(1, p), this.pages); this.load(); }

  load() {
    this.loading.set(true); this.error.set('');
    this.svc.purchases({ ...this.filters(), page: this.page, limit: this.limit }).subscribe({
      next: (r) => { this.items.set(r.items); this.total.set(r.total); this.summary.set(r.summary); this.loading.set(false); },
      error: (e) => { this.error.set(apiError(e)); this.loading.set(false); },
    });
  }

  exportCsv() {
    this.exporting.set(true);
    this.svc.exportPurchases(this.filters()).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `achats-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
        URL.revokeObjectURL(url);
        this.exporting.set(false);
      },
      error: (e) => { this.toast.error(apiError(e, "Export impossible")); this.exporting.set(false); },
    });
  }

  /** Paiement resté « en attente » (webhook jamais reçu) : on redemande l'état réel à CinetPay. */
  recheck(p: Purchase) {
    this.rechecking.set(p.id);
    this.svc.recheck(p.id).subscribe({
      next: (r) => {
        this.rechecking.set(null);
        if (r.status === 'paid') this.toast.success('Paiement confirmé, crédits ajoutés.');
        else if (r.status === 'failed') this.toast.error('Paiement refusé par le prestataire.');
        else this.toast.info('Toujours en attente côté prestataire.');
        this.load();
      },
      error: (e) => { this.rechecking.set(null); this.toast.error(apiError(e)); },
    });
  }
}
