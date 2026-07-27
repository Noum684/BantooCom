import { Component, OnInit, inject, signal} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import {
  NgApexchartsModule,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexStroke,
  ApexDataLabels,
  ApexTooltip,
  ApexFill,
  ApexGrid,
  ApexNonAxisChartSeries,
  ApexLegend,
  ApexPlotOptions,
} from 'ng-apexcharts';
import { AnalyticsService, DashboardStats } from '../../../core/services/analytics';
import { CampagnService } from '../../../core/services/campagn';
import { MessageService } from '../../../core/services/message';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';

@Component({
  selector: 'app-overview',
  imports: [CommonModule, NgApexchartsModule, RouterModule, TranslatePipe],
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class Overview implements OnInit {
  private analyticsService = inject(AnalyticsService);
  private campagnService = inject(CampagnService);
  private messageService = inject(MessageService);

  loading = signal(true);
  stats = signal<DashboardStats | null>(null);

  // Aire : messages envoyés / jour
  messagesTrendSeries: ApexAxisChartSeries = [];
  messagesTrendChart: ApexChart = { type: 'area', height: 280, toolbar: { show: false }, fontFamily: 'Inter, sans-serif' };
  messagesTrendXAxis: ApexXAxis = { categories: [] };
  messagesTrendStroke: ApexStroke = { curve: 'smooth', width: 2.5 };
  messagesTrendFill: ApexFill = {
    type: 'gradient',
    gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.02, stops: [0, 90, 100] },
  };
  messagesTrendDataLabels: ApexDataLabels = { enabled: false };
  messagesTrendGrid: ApexGrid = { borderColor: '#f1f5f9', strokeDashArray: 4 };
  messagesTrendTooltip: ApexTooltip = { theme: 'light' };
  chartColors = ['#2563eb'];

  // Donut : statut des messages
  statusSeries: ApexNonAxisChartSeries = [];
  statusLabels: string[] = ['Envoyés', 'En attente', 'Échoués'];
  statusColors = ['#10b981', '#f59e0b', '#ef4444'];
  statusChart: ApexChart = { type: 'donut', height: 260, fontFamily: 'Inter, sans-serif' };
  statusLegend: ApexLegend = { position: 'bottom' };

  // Barres : campagnes par canal
  channelSeries: ApexAxisChartSeries = [];
  channelChart: ApexChart = { type: 'bar', height: 260, toolbar: { show: false }, fontFamily: 'Inter, sans-serif' };
  channelXAxis: ApexXAxis = { categories: ['SMS', 'WhatsApp'] };
  channelPlotOptions: ApexPlotOptions = { bar: { borderRadius: 6, columnWidth: '45%', distributed: true } };
  channelColors = ['#2563eb', '#10b981'];
  channelDataLabels: ApexDataLabels = { enabled: false };

  providerBreakdown: { name: string; count: number; pct: number }[] = [];

  get hasStatusData(): boolean {
    return Array.isArray(this.statusSeries) &&
      (this.statusSeries as number[]).some((v) => v > 0);
  }

  ngOnInit() {
    forkJoin({
      stats: this.analyticsService.getMyStats(),
      campagns: this.campagnService.getAll(),
      messages: this.messageService.getAll(),
    }).subscribe({
      next: ({ stats, campagns, messages }) => {
        this.stats.set(stats);
        this.buildMessagesTrend(messages);
        this.buildStatusDonut(messages);
        this.buildChannelBars(campagns);
        this.buildProviderBreakdown(messages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private buildMessagesTrend(messages: any[]) {
    const days: string[] = [];
    const counts: Record<string, number> = {};
    const today = new Date();

    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push(key);
      counts[key] = 0;
    }

    for (const m of messages) {
      if (!m.createdAt) continue;
      const key = new Date(m.createdAt).toISOString().slice(0, 10);
      if (key in counts) counts[key]++;
    }

    this.messagesTrendXAxis = {
      categories: days.map((d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })),
      labels: { style: { fontSize: '11px', colors: '#9ca3af' } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    };
    this.messagesTrendSeries = [{ name: 'Messages', data: days.map((d) => counts[d]) }];
  }

  private buildStatusDonut(messages: any[]) {
    const sent = messages.filter((m) => (m.status || '').toLowerCase().includes('sent') || (m.status || '').toLowerCase().includes('deliver')).length;
    const failed = messages.filter((m) => (m.status || '').toLowerCase().includes('fail')).length;
    const pending = Math.max(0, messages.length - sent - failed);
    this.statusSeries = [sent, pending, failed];
  }

  private buildChannelBars(campagns: any[]) {
    const sms = campagns.filter((c) => (c.type || '').toLowerCase() === 'sms').length;
    const wa = campagns.filter((c) => (c.type || '').toLowerCase().includes('whatsapp')).length;
    this.channelSeries = [{ name: 'Campagnes', data: [sms, wa] }];
  }

  private buildProviderBreakdown(messages: any[]) {
    const counts: Record<string, number> = {};
    for (const m of messages) {
      const name = m.provider?.name || m.provider || 'Non spécifié';
      counts[name] = (counts[name] || 0) + 1;
    }
    const total = messages.length || 1;
    this.providerBreakdown = Object.entries(counts)
      .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  traslateStatus(status: string): string {
    const s = (status || '').toLowerCase();
    if (s.includes('sent') || s.includes('deliver')) return 'Envoyé';
    if (s.includes('fail')) return 'Échoué';
    if (s.includes('pend')) return 'En attente';
    return status;
  }

  translate(type: string): string {
    const t = (type || '').toLowerCase();
    if (t === 'sms') return 'SMS';
    if (t.includes('whatsapp')) return 'WhatsApp';
    return type;
  }
}
