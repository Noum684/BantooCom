import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PublicEvent, PublicSalesService } from '../../../core/services/public-sales';
import { apiError, money } from '../../../shared/utils/format';

/** Page publique /e/:id[?ref=<marchandId>] : un client achète ses tickets et paie en Mobile Money. */
@Component({
  selector: 'app-event-public',
  imports: [CommonModule, FormsModule],
  templateUrl: './event-public.html',
  styleUrls: ['../../../shared/styles/data-pages.css', '../../../shared/styles/public-pages.css'],
})
export class EventPublic implements OnInit {
  private svc = inject(PublicSalesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  money = money;
  id = this.route.snapshot.paramMap.get('id')!;
  ref = this.route.snapshot.queryParamMap.get('ref') ?? undefined;

  event = signal<PublicEvent | null>(null);
  loading = signal(true);
  loadError = signal('');
  paying = signal(false);
  error = signal('');

  quantity = signal(1);
  buyerName = '';
  buyerPhone = '';
  buyerEmail = '';

  /** Nombre maximum de tickets achetables en une fois. */
  maxQty = computed(() => {
    const r = this.event()?.remaining;
    return Math.max(1, Math.min(10, r === null || r === undefined ? 10 : r));
  });
  total = computed(() => (this.event()?.price ?? 0) * this.quantity());
  canBuy = computed(() => {
    const e = this.event();
    return !!e && !e.soldOut && !e.over;
  });

  ngOnInit() {
    this.svc.event(this.id).subscribe({
      next: (e) => { this.event.set(e); this.loading.set(false); },
      error: (err) => { this.loadError.set(apiError(err, 'Évènement introuvable ou fermé à la vente')); this.loading.set(false); },
    });
  }

  step(delta: number) {
    this.quantity.set(Math.min(this.maxQty(), Math.max(1, this.quantity() + delta)));
  }

  pay() {
    const name = this.buyerName.trim();
    const phone = this.buyerPhone.replace(/[\s.-]/g, '');
    const email = this.buyerEmail.trim();
    if (name.length < 2) return this.error.set('Indiquez votre nom');
    if (!/^\+?\d{8,15}$/.test(phone)) return this.error.set('Numéro de téléphone invalide (ex. +22370000000)');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return this.error.set('Adresse e-mail invalide');

    this.paying.set(true);
    this.error.set('');
    this.svc.checkout(this.id, {
      quantity: this.quantity(), buyerName: name, buyerPhone: phone,
      buyerEmail: email || undefined, ref: this.ref,
    }).subscribe({
      next: (r) => {
        // Évènement gratuit : tickets immédiats. Sinon : redirection vers la page de paiement CinetPay.
        if (r.paymentUrl) window.location.href = r.paymentUrl;
        else this.router.navigate(['/order', r.orderId]);
      },
      error: (err) => { this.error.set(apiError(err, "Le paiement n'a pas pu démarrer")); this.paying.set(false); },
    });
  }
}
