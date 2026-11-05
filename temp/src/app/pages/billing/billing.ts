import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { BillingInfo, BillingService } from '../../core/services/billing';
import { ToastService } from '../../core/services/toast';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-billing',
  imports: [CommonModule, RouterModule],
  templateUrl: './billing.html',
  styleUrl: './billing.css',
})
export class Billing implements OnInit {
  private billingService = inject(BillingService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  info = signal<BillingInfo | null>(null);
  loading = signal(true);
  paying = signal<string | null>(null);
  activeTab = signal<'plans' | 'credits' | 'history'>('plans');

  ngOnInit() {
    if (this.route.snapshot.queryParamMap.get('success') === 'true') {
      this.toast.success('Paiement confirmé ! Vos crédits ont été ajoutés.');
    }
    this.load();
  }

  load() {
    this.loading.set(true);
    this.billingService.getInfo().subscribe({
      next: (d) => {
        this.info.set(d); this.loading.set(false);
      },
      error: () => {
        this.loading.set(false); this.toast.error('Impossible de charger la facturation');
      },
    });
  }

  subscribePlan(key: string) {
    if (key === 'free') return;
    if (key === 'enterprise') {
      window.location.href = 'mailto:traorenoumoutene684@gmail.com?subject=Plan Enterprise'; return;
    }
    this.paying.set(`plan_${key}`);
    this.billingService.subscribe(key).subscribe({
      next: (r) => {
        window.location.href = r.paymentUrl;
      },
      error: (e) => {
        this.toast.error(e.error?.message || 'Erreur'); this.paying.set(null);
      },
    });
  }

  buyPack(packId: string) {
    this.paying.set(packId);
    this.billingService.buyCreditPack(packId).subscribe({
      next: (r) => {
        window.location.href = r.paymentUrl;
      },
      error: (e) => {
        this.toast.error(e.error?.message || 'Erreur'); this.paying.set(null);
      },
    });
  }

  get planKeys(): string[] {
    return this.info() ? Object.keys(this.info()!.plans) : [];
  }
  isCurrentPlan(k: string): boolean {
    return this.info()?.plan === k;
  }
  isPaying(id: string): boolean {
    return this.paying() === id;
  }
  planBadgeClass(k: string): string {
    return ({
      free: 'badge-gray', starter: 'badge-blue', business: 'badge-purple', enterprise: 'badge-gold'
    } as any)[k] || 'badge-gray';
  }
  formatCredits(n: number): string {
    return n >= 999999 ? 'Illimité' : n.toLocaleString('fr-FR');
  }
  formatPrice(p: number): string {
    return p === 0 ? 'Gratuit' : `${p.toLocaleString('fr-FR')} FCFA`;
  }
  statusBadge(s: string): string {
    return ({
      paid: 'badge-success', pending: 'badge-yellow', failed: 'badge-error', cancelled: 'badge-gray'
    } as any)[s] || 'badge-gray';
  }
  statusLabel(s: string): string {
    return ({
      paid: 'Payé', pending: 'En attente', failed: 'Échoué', cancelled: 'Annulé'
    } as any)[s] || s;
  }
}
