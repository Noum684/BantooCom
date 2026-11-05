import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PaymentDetail as PaymentDetailModel, PaymentService } from '../../../core/services/payment';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';
import { COMMISSION_STATUS, METHOD_LABELS, PAYMENT_STATUS, TICKET_STATUS, apiError, money } from '../../../shared/utils/format';

@Component({
  selector: 'app-payment-detail',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './payment-detail.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class PaymentDetail implements OnInit {
  private svc = inject(PaymentService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  STATUS = PAYMENT_STATUS;
  TICKET = TICKET_STATUS;
  COMMISSION = COMMISSION_STATUS;
  METHOD = METHOD_LABELS;
  money = money;

  payment = signal<PaymentDetailModel | null>(null);
  loading = signal(true);
  error = signal('');
  showRefund = signal(false);
  refunding = signal(false);
  verifying = signal(false);
  reason = '';

  ngOnInit() { this.load(); }

  load() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.svc.get(id).subscribe({
      next: (p) => { this.payment.set(p); this.loading.set(false); },
      error: (err) => { this.error.set(apiError(err, 'Paiement introuvable')); this.loading.set(false); },
    });
  }

  /** Revérifie auprès de CinetPay un paiement en ligne resté « en attente ». */
  verify() {
    const p = this.payment();
    if (!p) return;
    this.verifying.set(true);
    this.svc.verify(p.id).subscribe({
      next: (r) => {
        this.verifying.set(false);
        if (!r.checked) this.toast.error('CinetPay ne répond pas, réessayez dans un instant');
        else this.toast.success(r.status === 'succeeded' ? 'Paiement confirmé' : r.status === 'failed' ? 'Paiement échoué' : 'Toujours en attente côté CinetPay');
        this.load();
      },
      error: (err) => { this.toast.error(apiError(err, 'Vérification impossible')); this.verifying.set(false); },
    });
  }

  async refund() {
    const p = this.payment();
    if (!p) return;
    const ok = await this.confirm.confirm({
      title: 'Rembourser ce paiement',
      message: `Rembourser ${money(p.amount)} ? Les tickets seront annulés et la commission éventuelle annulée.`
        + (p.method === 'cinetpay' ? ' Le reversement au client doit ensuite être fait depuis votre compte CinetPay / Mobile Money.' : ''),
      confirmText: 'Rembourser',
      danger: true,
    });
    if (!ok) return;
    this.refunding.set(true);
    this.svc.refund(p.id, this.reason.trim()).subscribe({
      next: (r) => {
        this.toast.success(r.commissionAlreadyPaid ? 'Remboursé — la commission avait déjà été payée' : 'Paiement remboursé');
        this.showRefund.set(false);
        this.refunding.set(false);
        this.load();
      },
      error: (err) => { this.toast.error(apiError(err, 'Remboursement impossible')); this.refunding.set(false); },
    });
  }
}
