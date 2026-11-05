import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MessageService, Message } from '../../../core/services/message';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-message-detail',
  imports: [CommonModule, RouterModule],
  templateUrl: './message-detail.html',
  styleUrl: './message-detail.css',
})
export class MessageDetail implements OnInit {
  message = signal<Message | null>(null);
  loading = signal(true);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private messageService: MessageService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.messageService.getOne(id).subscribe({
      next: (data) => { this.message.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.router.navigate(['/messages']); },
    });
  }

  async delete() {
    const m = this.message()!;
    const ok = await this.confirm.confirm({
      title: 'Supprimer le message',
      message: `Supprimer ce message envoyé à ${m.phone} ?`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.messageService.delete(m.id).subscribe({
      next: () => { this.toast.success('Message supprimé'); this.router.navigate(['/messages']); },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  contactName(m: Message): string {
    if (!m.contact) return m.phone;
    return [m.contact.firstName, m.contact.lastName].filter(Boolean).join(' ') || m.phone;
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      sent: 'status-sent', delivered: 'status-delivered',
      failed: 'status-failed', pending: 'status-pending',
    };
    return map[status] ?? 'status-pending';
  }

  statusIcon(status: string): string {
    const map: Record<string, string> = {
      sent: 'send', delivered: 'done_all',
      failed: 'error_outline', pending: 'schedule',
    };
    return map[status] ?? 'help_outline';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      sent: 'Envoyé', delivered: 'Délivré',
      failed: 'Échoué', pending: 'En attente',
    };
    return map[status] ?? status;
  }

  back() { this.router.navigate(['/messages']); }
}