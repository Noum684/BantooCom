import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { EventService, TicketEvent } from '../../../../core/services/event';
import { Marchant, MarchantService } from '../../../../core/services/marchant';
import { SaleResult, Ticket, TicketService } from '../../../../core/services/ticket';
import { ToastService } from '../../../../core/services/toast';
import { SectionTabs } from '../../../../shared/components/section-tabs/section-tabs';
import { PAYMENT_METHODS, TICKET_STATUS, apiError, isNoCompany, money } from '../../../../shared/utils/format';
import { TICKETING_TABS } from '../../../../shared/utils/tabs';

@Component({
  selector: 'app-ticket-list',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs],
  templateUrl: './ticket-list.html',
  styleUrls: ['../../../../shared/styles/data-pages.css'],
})
export class TicketList implements OnInit {
  private tickets = inject(TicketService);
  private events = inject(EventService);
  private merchants = inject(MarchantService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  tabs = TICKETING_TABS;
  STATUS = TICKET_STATUS;
  METHODS = PAYMENT_METHODS;
  money = money;

  items = signal<Ticket[]>([]);
  total = signal(0);
  loading = signal(true);
  error = signal('');
  noCompany = signal(false);

  eventOptions = signal<TicketEvent[]>([]);
  merchantOptions = signal<Marchant[]>([]);

  q = '';
  eventId = '';
  status = '';
  page = 1;
  readonly limit = 15;
  private timer?: ReturnType<typeof setTimeout>;

  // ── Vente ──
  showSale = signal(false);
  saleSaving = signal(false);
  saleError = signal('');
  saleResult = signal<SaleResult | null>(null);
  sale = this.emptySale();

  private emptySale() {
    return { eventId: '', quantity: 1, holderName: '', holderPhone: '', holderEmail: '', merchantId: '', method: 'cash', externalRef: '' };
  }

  ngOnInit() {
    this.eventId = this.route.snapshot.queryParamMap.get('eventId') ?? '';
    this.events.list().subscribe({ next: (l) => this.eventOptions.set(l), error: () => {} });
    this.merchants.list().subscribe({
      next: (l) => this.merchantOptions.set(l.filter((m) => m.status === 'active')),
      error: () => {},
    });
    this.load();
  }

  get pages() {
    return Math.max(1, Math.ceil(this.total() / this.limit));
  }

  get publishedEvents() {
    return this.eventOptions().filter((e) => e.status === 'published');
  }

  get selectedEvent() {
    return this.eventOptions().find((e) => e.id === this.sale.eventId) ?? null;
  }

  get saleTotal() {
    return (this.selectedEvent?.price ?? 0) * (this.sale.quantity || 0);
  }

  load() {
    this.loading.set(true);
    this.tickets.list({ q: this.q.trim(), eventId: this.eventId, status: this.status, page: this.page, limit: this.limit }).subscribe({
      next: (r) => { this.items.set(r.items); this.total.set(r.total); this.error.set(''); this.loading.set(false); },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, 'Impossible de charger les tickets'));
        this.loading.set(false);
      },
    });
  }

  onFilter() { this.page = 1; this.load(); }

  onSearch() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.onFilter(), 350);
  }

  go(p: number) {
    if (p < 1 || p > this.pages) return;
    this.page = p;
    this.load();
  }

  // ── Vente ──
  openSale() {
    this.sale = this.emptySale();
    this.sale.eventId = this.eventId || this.publishedEvents[0]?.id || '';
    this.saleError.set('');
    this.saleResult.set(null);
    this.showSale.set(true);
  }

  closeSale() {
    this.showSale.set(false);
    if (this.saleResult()) this.load();
  }

  submitSale() {
    const s = this.sale;
    if (!s.eventId) return this.saleError.set('Choisissez un évènement');
    if (s.holderName.trim().length < 2) return this.saleError.set('Le nom du porteur est requis');
    if (!(s.quantity >= 1 && s.quantity <= 50)) return this.saleError.set('Quantité : entre 1 et 50');

    this.saleSaving.set(true);
    this.saleError.set('');
    this.tickets.sell({
      eventId: s.eventId,
      quantity: Math.floor(s.quantity),
      holderName: s.holderName.trim(),
      holderPhone: s.holderPhone.trim() || undefined,
      holderEmail: s.holderEmail.trim() || undefined,
      merchantId: s.merchantId || undefined,
      method: this.saleTotal > 0 ? s.method : undefined,
      externalRef: s.externalRef.trim() || undefined,
    }).subscribe({
      next: (r) => { this.saleResult.set(r); this.saleSaving.set(false); this.toast.success(`${r.tickets.length} ticket(s) émis`); },
      error: (err) => { this.saleError.set(apiError(err, 'Échec de la vente')); this.saleSaving.set(false); },
    });
  }

  copy(text: string) {
    navigator.clipboard?.writeText(text).then(() => this.toast.success('Code copié'), () => {});
  }
}
