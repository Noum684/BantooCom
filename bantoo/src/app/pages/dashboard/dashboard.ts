import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService, DashboardStats } from '../../core/services/analytics';
import { Auth } from '../../core/services/auth';
import { TranslatePipe } from '../../core/i18n/translate-pipe';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  private auth = inject(Auth);
  stats = signal<DashboardStats | null>(null);
  loading = signal(true);
  // sidebarCollapsed = false;

  statCards = [
    { key: 'contacts', label: 'Contacts', icon: 'contacts', color: '#3b82f6', route: '/contacts' },
    { key: 'campagns', label: 'Campagnes', icon: 'campaign', color: '#8b5cf6', route: '/campaigns' },
    { key: 'messagesSent', label: 'Msgs envoyés', icon: 'send', color: '#10b981', route: '/messages' },
    { key: 'templates', label: 'Templates', icon: 'description', color: '#f59e0b', route: '/templates' },
  ];

  constructor(
    private statsService: AnalyticsService,
  ) { }

  ngOnInit() {
    this.statsService.getMyStats().subscribe({
      next: (s) => { this.stats.set(s); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  get userName(): string {
    return this.auth.currentUser()?.name || 'vous';
  }

  getValue(key: string): number {
    const s = this.stats();
    return s ? (s as any)[key] ?? 0 : 0;
  }

  get deliveryRate(): number {
    const s = this.stats();
    if (!s || !s.messages) return 0;
    return Math.round((s.messagesSent / s.messages) * 100);
  }

  pct(key: string): number {
    const s = this.stats();
    if (!s || !s.messages) return 0;
    return Math.round(((s as any)[key] / s.messages) * 100);
  }
}
