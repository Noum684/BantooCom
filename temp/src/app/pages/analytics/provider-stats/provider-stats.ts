import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProviderService } from '../../../core/services/provider';
import { MessageService } from '../../../core/services/message';

interface ProviderRow {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
  total: number;
  sent: number;
  failed: number;
  pending: number;
  successRate: number;
}

@Component({
  selector: 'app-provider-stats',
  imports: [CommonModule, RouterModule],
  templateUrl: './provider-stats.html',
  styleUrl: './provider-stats.css',
})
export class ProviderStats implements OnInit {
  private providerService = inject(ProviderService);
  private messageService = inject(MessageService);

  loading = signal(true);
  rows = signal<ProviderRow[]>([]);

  ngOnInit() {
    forkJoin({
      providers: this.providerService.getAll(),
      messages: this.messageService.getAll(),
    }).subscribe({
      next: ({ providers, messages }) => {
        const rows: ProviderRow[] = providers.map((p) => {
          const msgs = messages.filter((m: any) => (m.provider?.id || m.provider) === p.id);
          const sent = msgs.filter((m: any) => (m.status || '').toLowerCase().includes('sent') || (m.status || '').toLowerCase().includes('deliver')).length;
          const failed = msgs.filter((m: any) => (m.status || '').toLowerCase().includes('fail')).length;
          const total = msgs.length;
          const pending = Math.max(0, total - sent - failed);
          return {
            id: p.id,
            name: p.name,
            type: p.type,
            isActive: p.isActive,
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
}
