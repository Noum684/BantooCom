import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CampagnService } from '../../../core/services/campagn';
import { MessageService } from '../../../core/services/message';
import { RouterModule } from '@angular/router';

interface CampagnRow {
  id: string;
  name: string;
  type: string;
  status: string;
  total: number;
  sent: number;
  failed: number;
  pending: number;
  successRate: number;
}

@Component({
  selector: 'app-campagn-stats',
  imports: [CommonModule, RouterModule],
  templateUrl: './campagn-stats.html',
  styleUrl: './campagn-stats.css',
})
export class CampagnStats implements OnInit {
  private campagnService = inject(CampagnService);
  private messageService = inject(MessageService);

  loading = signal(true);
  rows = signal<CampagnRow[]>([]);
  sortKey = signal<'total' | 'successRate'>('total');

  ngOnInit() {
    forkJoin({
      campagns: this.campagnService.getAll(),
      messages: this.messageService.getAll(),
    }).subscribe({
      next: ({ campagns, messages }) => {
        const rows: CampagnRow[] = campagns.map((c: any) => {
          const msgs = messages.filter((m: any) => (m.campagn?.id || m.campagn) === c.id);
          const sent = msgs.filter((m: any) => (m.status || '').toLowerCase().includes('sent') || (m.status || '').toLowerCase().includes('deliver')).length;
          const failed = msgs.filter((m: any) => (m.status || '').toLowerCase().includes('fail')).length;
          const total = msgs.length;
          const pending = Math.max(0, total - sent - failed);
          return {
            id: c.id,
            name: c.name,
            type: c.type,
            status: c.status,
            total,
            sent,
            failed,
            pending,
            successRate: total > 0 ? Math.round((sent / total) * 100) : 0,
          };
        }).sort((a, b) => b.total - a.total);
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  sortBy(key: 'total' | 'successRate') {
    this.sortKey.set(key);
    this.rows.update((rows) => [...rows].sort((a, b) => b[key] - a[key]));
  }
}
