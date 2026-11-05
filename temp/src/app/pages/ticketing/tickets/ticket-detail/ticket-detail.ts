import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Ticket, TicketService } from '../../../../core/services/ticket';
import { ConfirmService } from '../../../../core/services/confirm';
import { ToastService } from '../../../../core/services/toast';
import { SCAN_RESULT, TICKET_STATUS, apiError, money } from '../../../../shared/utils/format';
import { qrDataUrl } from '../../../../shared/utils/qr';

@Component({
  selector: 'app-ticket-detail',
  imports: [CommonModule, RouterModule],
  templateUrl: './ticket-detail.html',
  styleUrls: ['../../../../shared/styles/data-pages.css', './ticket-detail.css'],
})
export class TicketDetail implements OnInit {
  private svc = inject(TicketService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  STATUS = TICKET_STATUS;
  SCAN = SCAN_RESULT;
  money = money;

  ticket = signal<Ticket | null>(null);
  loading = signal(true);
  error = signal('');
  busy = signal(false);
  qr = signal('');

  ngOnInit() {
    this.load();
  }

  load() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.svc.get(id).subscribe({
      next: (t) => {
        this.ticket.set(t);
        this.loading.set(false);
        qrDataUrl(t.code).then((u) => this.qr.set(u)).catch(() => this.qr.set(''));
      },
      error: (err) => { this.error.set(apiError(err, 'Ticket introuvable')); this.loading.set(false); },
    });
  }

  copy(code: string) {
    navigator.clipboard?.writeText(code).then(() => this.toast.success('Code copié'), () => {});
  }

  send(channel: 'sms' | 'whatsapp') {
    const t = this.ticket();
    if (!t) return;
    this.busy.set(true);
    this.svc.send(t.id, channel).subscribe({
      next: () => { this.toast.success(channel === 'sms' ? 'SMS envoyé' : 'Message WhatsApp envoyé'); this.busy.set(false); },
      error: (err) => { this.toast.error(apiError(err, "Échec de l'envoi")); this.busy.set(false); },
    });
  }

  async cancel() {
    const t = this.ticket();
    if (!t) return;
    const ok = await this.confirm.confirm({
      title: 'Annuler le ticket',
      message: `Annuler le ticket ${t.code} ? Il ne pourra plus être utilisé.`,
      confirmText: 'Annuler le ticket',
      danger: true,
    });
    if (!ok) return;
    this.svc.cancel(t.id).subscribe({
      next: () => { this.toast.success('Ticket annulé'); this.load(); },
      error: (err) => this.toast.error(apiError(err)),
    });
  }
}
