import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService, DashboardStats } from '../../core/services/analytics';
import { Auth } from '../../core/services/auth';
import { BillingInfo, BillingService } from '../../core/services/billing';
import { SettingsService } from '../../core/services/setting';
import { TicketService, TicketStats } from '../../core/services/ticket';
import { PaymentService, TransactionStats } from '../../core/services/payment';
import { TwoFactorService } from '../../core/services/two-factor';
import { StatsCard } from '../../shared/components/stats-card/stats-card';
import { ChartsCard } from '../../shared/components/charts-card/charts-card';
import { money } from '../../shared/utils/format';

interface Step { label: string; hint: string; icon: string; route: string; done: boolean }

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, StatsCard, ChartsCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private auth = inject(Auth);
  private analytics = inject(AnalyticsService);
  private billing = inject(BillingService);
  private settings = inject(SettingsService);
  private tickets = inject(TicketService);
  private payments = inject(PaymentService);
  private twoFactor = inject(TwoFactorService);

  money = money;
  today = new Date();

  stats = signal<DashboardStats | null>(null);
  loading = signal(true);
  credits = signal<BillingInfo | null>(null);
  hasCompany = signal<boolean | null>(null);
  twoFactorOn = signal<boolean | null>(null);
  ticketStats = signal<TicketStats | null>(null);
  txStats = signal<TransactionStats | null>(null);

  userName = computed(() => this.auth.currentUser()?.name?.split(' ')[0] || '');

  deliveryRate = computed(() => {
    const s = this.stats();
    return s && s.messages ? Math.round((s.messagesSent / s.messages) * 100) : 0;
  });

  messageSeries = computed(() => {
    const s = this.stats();
    return s ? [s.messagesSent, s.messagesPending, s.messagesFailed] : [];
  });
  campaignSeries = computed(() => {
    const s = this.stats();
    return s ? [s.campagnsSent, s.campagnsScheduled, s.campagnsDraft] : [];
  });

  /** Barre de crédits : part restante du quota mensuel du plan. */
  smsPct = computed(() => this.share(this.credits()?.smsCredits, this.credits()?.plans?.[this.credits()?.plan ?? '']?.sms));
  waPct = computed(() => this.share(this.credits()?.whatsappCredits, this.credits()?.plans?.[this.credits()?.plan ?? '']?.whatsapp));

  /** Liste « Premiers pas » : se coche toute seule à partir des vraies données. */
  steps = computed<Step[]>(() => {
    const s = this.stats();
    return [
      { label: 'Renseigner mon entreprise', hint: 'Nom, téléphone, site web', icon: 'business', route: '/settings/company/create', done: this.hasCompany() === true },
      { label: 'Importer mes contacts', hint: 'Fichier CSV ou Excel', icon: 'contacts', route: '/contacts/import', done: (s?.contacts ?? 0) > 0 },
      { label: 'Créer un template', hint: 'Un message réutilisable', icon: 'description', route: '/templates', done: (s?.templates ?? 0) > 0 },
      { label: 'Lancer ma première campagne', hint: 'SMS ou WhatsApp', icon: 'campaign', route: '/campagns/create', done: (s?.campagns ?? 0) > 0 },
      { label: 'Activer la double authentification', hint: 'Protège votre compte', icon: 'shield', route: '/settings/security', done: this.twoFactorOn() === true },
    ];
  });
  doneCount = computed(() => this.steps().filter((x) => x.done).length);
  progress = computed(() => Math.round((this.doneCount() / this.steps().length) * 100));
  showSteps = computed(() => !this.loading() && this.doneCount() < this.steps().length);

  ngOnInit() {
    this.analytics.getMyStats().subscribe({
      next: (s) => { this.stats.set(s); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.billing.getInfo().subscribe({ next: (b) => this.credits.set(b), error: () => { } });
    this.settings.getCompany().subscribe({ next: () => this.hasCompany.set(true), error: (e) => this.hasCompany.set(e?.status === 404 ? false : null) });
    this.twoFactor.status().subscribe({ next: (s) => this.twoFactorOn.set(s.enabled), error: () => { } });
    // Modules « business » : seulement si l'utilisateur a une entreprise (sinon l'API répond 403 et on masque les cartes).
    this.tickets.stats().subscribe({ next: (s) => this.ticketStats.set(s), error: () => { } });
    this.payments.stats().subscribe({ next: (s) => this.txStats.set(s), error: () => { } });
  }

  private share(left?: number, total?: number): number {
    if (left === undefined || !total) return 0;
    return Math.max(0, Math.min(100, Math.round((left / total) * 100)));
  }
}
