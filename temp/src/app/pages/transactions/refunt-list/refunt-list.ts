import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PaymentService, Refund } from '../../../core/services/payment';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { StatsCard } from '../../../shared/components/stats-card/stats-card';
import { apiError, isNoCompany, money } from '../../../shared/utils/format';
import { TRANSACTIONS_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-refunt-list',
  imports: [CommonModule, RouterModule, SectionTabs, StatsCard],
  templateUrl: './refunt-list.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class RefuntList implements OnInit {
  private svc = inject(PaymentService);

  tabs = TRANSACTIONS_TABS;
  money = money;

  items = signal<Refund[]>([]);
  loading = signal(true);
  error = signal('');
  noCompany = signal(false);

  total = computed(() => this.items().reduce((s, r) => s + r.amount, 0));

  ngOnInit() {
    this.svc.refunds().subscribe({
      next: (l) => { this.items.set(l); this.loading.set(false); },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, 'Impossible de charger les remboursements'));
        this.loading.set(false);
      },
    });
  }
}
