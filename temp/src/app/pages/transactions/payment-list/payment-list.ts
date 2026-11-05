import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Marchant, MarchantService } from '../../../core/services/marchant';
import { Payment, PaymentService, TransactionStats } from '../../../core/services/payment';
import { ToastService } from '../../../core/services/toast';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { StatsCard } from '../../../shared/components/stats-card/stats-card';
import { ChartsCard } from '../../../shared/components/charts-card/charts-card';
import { METHOD_LABELS, PAYMENT_METHODS, PAYMENT_STATUS, apiError, isNoCompany, money, shortDay } from '../../../shared/utils/format';
import { TRANSACTIONS_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-payment-list',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs, StatsCard, ChartsCard],
  templateUrl: './payment-list.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class PaymentList implements OnInit {
  private svc = inject(PaymentService);
  private merchants = inject(MarchantService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  tabs = TRANSACTIONS_TABS;
  STATUS = PAYMENT_STATUS;
  METHOD = METHOD_LABELS;
  METHODS = PAYMENT_METHODS;
  money = money;

  items = signal<Payment[]>([]);
  total = signal(0);
  stats = signal<TransactionStats | null>(null);
  merchantOptions = signal<Marchant[]>([]);
  loading = signal(true);
  exporting = signal(false);
  error = signal('');
  noCompany = signal(false);

  q = '';
  status = '';
  method = '';
  merchantId = '';
  page = 1;
  readonly limit = 15;
  private timer?: ReturnType<typeof setTimeout>;

  categories = computed(() => (this.stats()?.daily ?? []).map((d) => shortDay(d.day)));
  revenueSeries = computed(() => [{ name: 'Encaissements (FCFA)', data: (this.stats()?.daily ?? []).map((d) => d.revenue) }]);
  methodLabels = computed(() => (this.stats()?.byMethod ?? []).map((m) => METHOD_LABELS[m.method] ?? m.method));
  methodSeries = computed(() => (this.stats()?.byMethod ?? []).map((m) => m.total));

  ngOnInit() {
    this.merchantId = this.route.snapshot.queryParamMap.get('merchantId') ?? '';
    this.merchants.list().subscribe({ next: (l) => this.merchantOptions.set(l), error: () => {} });
    this.svc.stats().subscribe({ next: (s) => this.stats.set(s), error: () => {} });
    this.load();
  }

  get pages() { return Math.max(1, Math.ceil(this.total() / this.limit)); }

  load() {
    this.loading.set(true);
    this.svc.list({ q: this.q.trim(), status: this.status, method: this.method, merchantId: this.merchantId, page: this.page, limit: this.limit }).subscribe({
      next: (r) => { this.items.set(r.items); this.total.set(r.total); this.error.set(''); this.loading.set(false); },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, 'Impossible de charger les paiements'));
        this.loading.set(false);
      },
    });
  }

  /** Télécharge un CSV avec les filtres actuels. */
  exportCsv() {
    this.exporting.set(true);
    this.svc.exportCsv({ q: this.q.trim(), status: this.status, method: this.method, merchantId: this.merchantId }).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `paiements-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.exporting.set(false);
      },
      error: () => { this.toast.error("Export impossible, réessayez"); this.exporting.set(false); },
    });
  }

  onFilter() { this.page = 1; this.load(); }
  onSearch() { clearTimeout(this.timer); this.timer = setTimeout(() => this.onFilter(), 350); }
  go(p: number) { if (p >= 1 && p <= this.pages) { this.page = p; this.load(); } }
}
