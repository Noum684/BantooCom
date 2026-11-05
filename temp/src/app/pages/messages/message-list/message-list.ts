import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService, Message } from '../../../core/services/message';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-message-list',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './message-list.html',
  styleUrl: './message-list.css',
})
export class MessageList implements OnInit {
  messages = signal<Message[]>([]);
  loading = signal(true);
  search = signal('');
  statusFilter = signal('all');

  filtered = computed(() => {
    const q = this.search().toLowerCase();
    const s = this.statusFilter();
    return this.messages().filter(m => {
      const matchSearch =
        m.phone.toLowerCase().includes(q) ||
        m.content.toLowerCase().includes(q) ||
        (m.contact?.firstName + ' ' + m.contact?.lastName).toLowerCase().includes(q);
      const matchStatus = s === 'all' || m.status === s;
      return matchSearch && matchStatus;
    });
  });

  statuses = ['all', 'sent', 'delivered', 'failed', 'pending'];

  constructor(
    private messageService: MessageService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.messageService.getAll().subscribe({
      next: (data) => { this.messages.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  async delete(m: Message) {
    const ok = await this.confirm.confirm({
      title: 'Supprimer le message',
      message: `Supprimer ce message envoyé à ${m.phone} ?`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.messageService.delete(m.id).subscribe({
      next: () => { this.toast.success('Message supprimé'); this.load(); },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  contactName(m: Message): string {
    if (!m.contact) return m.phone;
    const name = [m.contact.firstName, m.contact.lastName].filter(Boolean).join(' ');
    return name || m.phone;
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      sent: 'status-sent',
      delivered: 'status-delivered',
      failed: 'status-failed',
      pending: 'status-pending',
    };
    return map[status] ?? 'status-pending';
  }

  statusIcon(status: string): string {
    const map: Record<string, string> = {
      sent: 'send',
      delivered: 'done_all',
      failed: 'error_outline',
      pending: 'schedule',
    };
    return map[status] ?? 'help_outline';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      sent: 'Envoyé',
      delivered: 'Délivré',
      failed: 'Échoué',
      pending: 'En attente',
      all: 'Tous',
    };
    return map[status] ?? status;
  }

  preview(content: string, max = 80): string {
    return content.length > max ? content.slice(0, max) + '…' : content;
  }
}