import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { EventService, TicketEvent } from '../../../../core/services/event';
import { TicketService, TicketStats } from '../../../../core/services/ticket';
import { SectionTabs } from '../../../../shared/components/section-tabs/section-tabs';
import { StatsCard } from '../../../../shared/components/stats-card/stats-card';
import { ChartsCard } from '../../../../shared/components/charts-card/charts-card';
import { EVENT_STATUS, SCAN_RESULT, apiError, isNoCompany, money, shortDay } from '../../../../shared/utils/format';
import { TICKETING_TABS } from '../../../../shared/utils/tabs';

@Component({
  selector: 'app-ticket-stats',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs, StatsCard, ChartsCard],
  templateUrl: './ticket-stats.html',
  styleUrls: ['../../../../shared/styles/data-pages.css'],
})
export class TicketStatsPage implements OnInit {
  private svc = inject(TicketService);
  private events = inject(EventService);

  tabs = TICKETING_TABS;
  money = money;
  STATUS = EVENT_STATUS;

  stats = signal<TicketStats | null>(null);
  eventOptions = signal<TicketEvent[]>([]);
  loading = signal(true);
  error = signal('');
  noCompany = signal(false);
  eventId = '';

  categories = computed(() => (this.stats()?.daily ?? []).map((d) => shortDay(d.day)));
  ticketsSeries = computed(() => [{ name: 'Tickets vendus', data: (this.stats()?.daily ?? []).map((d) => d.tickets) }]);
  revenueSeries = computed(() => [{ name: 'Revenus (FCFA)', data: (this.stats()?.daily ?? []).map((d) => d.revenue) }]);

  private scanKeys = computed(() => Object.keys(this.stats()?.scans ?? {}));
  scanLabels = computed(() => this.scanKeys().map((k) => SCAN_RESULT[k]?.label ?? k));
  scanSeries = computed(() => this.scanKeys().map((k) => (this.stats()!.scans as any)[k] as number));
  scanColors = computed(() =>
    this.scanKeys().map((k) => ({ green: '#10b981', amber: '#f59e0b', red: '#ef4444', blue: '#2563eb', gray: '#9ca3af', purple: '#8b5cf6' } as any)[SCAN_RESULT[k]?.color ?? 'gray']),
  );

  ngOnInit() {
    this.events.list().subscribe({ next: (l) => this.eventOptions.set(l), error: () => {} });
    this.load();
  }

  load() {
    this.loading.set(true);
    this.svc.stats(this.eventId || undefined).subscribe({
      next: (s) => { this.stats.set(s); this.error.set(''); this.loading.set(false); },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, 'Impossible de charger les statistiques'));
        this.loading.set(false);
      },
    });
  }

  pct(sold: number, capacity: number) {
    return capacity > 0 ? Math.min(100, Math.round((sold / capacity) * 100)) : 0;
  }
}
