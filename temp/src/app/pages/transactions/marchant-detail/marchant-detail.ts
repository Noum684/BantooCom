import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Marchant, MarchantService } from '../../../core/services/marchant';
import { EventService, TicketEvent } from '../../../core/services/event';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';
import { StatsCard } from '../../../shared/components/stats-card/stats-card';
import { METHOD_LABELS, PAYMENT_STATUS, apiError, money } from '../../../shared/utils/format';

@Component({
  selector: 'app-marchant-detail',
  imports: [CommonModule, FormsModule, RouterModule, StatsCard],
  templateUrl: './marchant-detail.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class MarchantDetail implements OnInit {
  private svc = inject(MarchantService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private eventsSvc = inject(EventService);

  STATUS = PAYMENT_STATUS;
  METHOD = METHOD_LABELS;
  money = money;

  merchant = signal<Marchant | null>(null);
  loading = signal(true);
  error = signal('');
  paying = signal(false);
  events = signal<TicketEvent[]>([]);
  refEventId = '';

  ngOnInit() {
    this.load();
    this.eventsSvc.list('published').subscribe({
      next: (l) => { this.events.set(l); this.refEventId = l[0]?.id ?? ''; },
      error: () => {},
    });
  }

  /** Lien de vente en ligne parrainé : la commission de ce marchand sera créée automatiquement. */
  get referralLink(): string {
    const m = this.merchant();
    return m && this.refEventId ? `${location.origin}/e/${this.refEventId}?ref=${m.id}` : '';
  }

  copyReferral() {
    const link = this.referralLink;
    if (!link) return;
    navigator.clipboard?.writeText(link).then(() => this.toast.success('Lien copié'), () => this.toast.error(link));
  }

  load() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.svc.get(id).subscribe({
      next: (m) => { this.merchant.set(m); this.loading.set(false); },
      error: (err) => { this.error.set(apiError(err, 'Marchand introuvable')); this.loading.set(false); },
    });
  }

  async payCommissions() {
    const m = this.merchant();
    if (!m) return;
    const ok = await this.confirm.confirm({
      title: 'Solder les commissions',
      message: `Marquer ${money(m.commissionDue)} de commissions comme payées à « ${m.name} » ?`,
      confirmText: 'Marquer comme payé',
    });
    if (!ok) return;
    this.paying.set(true);
    this.svc.payCommissions(m.id).subscribe({
      next: (r) => { this.toast.success(`${r.count} commission(s) soldée(s) — ${money(r.total)}`); this.paying.set(false); this.load(); },
      error: (err) => { this.toast.error(apiError(err)); this.paying.set(false); },
    });
  }
}
