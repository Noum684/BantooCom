import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Order, PublicSalesService } from '../../../core/services/public-sales';
import { apiError, money } from '../../../shared/utils/format';
import { qrDataUrl } from '../../../shared/utils/qr';

const POLL_MS = 3000;
const MAX_POLLS = 40; // ≈ 2 minutes

/** Page /order/:id : retour du paiement CinetPay. Interroge le serveur jusqu'à confirmation, puis affiche les tickets + QR. */
@Component({
  selector: 'app-order-status',
  imports: [CommonModule, RouterModule],
  templateUrl: './order-status.html',
  styleUrls: ['../../../shared/styles/data-pages.css', '../../../shared/styles/public-pages.css'],
})
export class OrderStatus implements OnInit, OnDestroy {
  private svc = inject(PublicSalesService);
  private route = inject(ActivatedRoute);

  money = money;
  id = this.route.snapshot.paramMap.get('id')!;

  order = signal<Order | null>(null);
  loading = signal(true);
  error = signal('');
  gaveUp = signal(false);
  qr = signal<Record<string, string>>({});

  private timer?: ReturnType<typeof setTimeout>;
  private polls = 0;

  ngOnInit() { this.load(); }
  ngOnDestroy() { clearTimeout(this.timer); }

  refresh() {
    this.gaveUp.set(false);
    this.polls = 0;
    this.load();
  }

  private load() {
    this.svc.order(this.id).subscribe({
      next: async (o) => {
        this.order.set(o);
        this.loading.set(false);
        this.error.set('');
        if (o.status === 'succeeded') {
          const entries = await Promise.all(o.tickets.map(async (t) => [t.code, await qrDataUrl(t.code)] as const));
          this.qr.set(Object.fromEntries(entries));
        } else if (o.status === 'pending') {
          if (++this.polls >= MAX_POLLS) this.gaveUp.set(true);
          else this.timer = setTimeout(() => this.load(), POLL_MS);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiError(err, 'Commande introuvable'));
      },
    });
  }

  print() { window.print(); }
}
