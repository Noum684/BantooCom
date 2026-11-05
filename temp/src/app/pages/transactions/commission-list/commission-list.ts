import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Marchant, MarchantService } from '../../../core/services/marchant';
import { Commission, PaymentService } from '../../../core/services/payment';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { StatsCard } from '../../../shared/components/stats-card/stats-card';
import { COMMISSION_STATUS, apiError, isNoCompany, money } from '../../../shared/utils/format';
import { TRANSACTIONS_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-commission-list',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs, StatsCard],
  templateUrl: './commission-list.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class CommissionList implements OnInit {
  private svc = inject(PaymentService);
  private merchants = inject(MarchantService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  tabs = TRANSACTIONS_TABS;
  STATUS = COMMISSION_STATUS;
  money = money;

  items = signal<Commission[]>([]);
  merchantOptions = signal<Marchant[]>([]);
  loading = signal(true);
  error = signal('');
  noCompany = signal(false);
  status = 'due';
  merchantId = '';

  totalDue = computed(() => this.items().filter((c) => c.status === 'due').reduce((s, c) => s + c.amount, 0));
  totalPaid = computed(() => this.items().filter((c) => c.status === 'paid').reduce((s, c) => s + c.amount, 0));

  ngOnInit() {
    this.merchants.list().subscribe({ next: (l) => this.merchantOptions.set(l), error: () => {} });
    this.load();
  }

  load() {
    this.loading.set(true);
    this.svc.commissions({ status: this.status, merchantId: this.merchantId }).subscribe({
      next: (l) => { this.items.set(l); this.error.set(''); this.loading.set(false); },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, 'Impossible de charger les commissions'));
        this.loading.set(false);
      },
    });
  }

  async pay(c: Commission) {
    const ok = await this.confirm.confirm({
      title: 'Payer la commission',
      message: `Marquer ${money(c.amount)} comme payé à « ${c.merchantName} » ?`,
      confirmText: 'Marquer comme payé',
    });
    if (!ok) return;
    this.svc.payCommission(c.id).subscribe({
      next: () => { this.toast.success('Commission payée'); this.load(); },
      error: (err) => this.toast.error(apiError(err)),
    });
  }
}
