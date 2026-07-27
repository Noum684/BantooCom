import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageService, Message } from '../../../core/services/message';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
@Component({
  selector: 'app-message-list',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './message-list.html',
  styleUrl: './message-list.css',
})
export class MessageList implements OnInit {
  messages = signal<Message[]>([]);
  loading = signal(true);
  filter = signal<string>('all');

  constructor(
    private messageService: MessageService,
  ) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.messageService.getAll().subscribe({
      next: (data) => { this.messages.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  get filtered(): Message[] {
    const f = this.filter();
    if (f === 'all') return this.messages();
    return this.messages().filter(m => m.status === f);
  }

  setFilter(f: string) { this.filter.set(f); }

  statusBadge(status: string): string {
    const map: Record<string, string> = {
      sent: 'badge-success', pending: 'badge-warning', failed: 'badge-danger',
    };
    return map[status] || 'badge-gray';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { sent: 'Envoyé', pending: 'En attente', failed: 'Échoué' };
    return map[status] || status;
  }

  delete(m: Message) {
    if (!confirm('Supprimer ce message ?')) return;
    this.messageService.delete(m.id).subscribe(() => this.load());
  }

  count(status: string): number {
    if (status === 'all') return this.messages().length;
    return this.messages().filter(m => m.status === status).length;
  }
}