import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ActivityItem, AdminService, AdminUserDetail as Detail } from '../../../core/services/admin';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';
import { METHOD_LABELS, PLAN_LABELS, PURCHASE_KIND, PURCHASE_STATUS, actionLabel, apiError, money } from '../../../shared/utils/format';

@Component({
  selector: 'app-admin-user-detail',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-user-detail.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class AdminUserDetail implements OnInit {
  private svc = inject(AdminService);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  money = money;
  KIND = PURCHASE_KIND;
  STATUS = PURCHASE_STATUS;
  PLAN = PLAN_LABELS;
  PLANS = Object.entries(PLAN_LABELS).map(([value, label]) => ({ value, label }));
  METHOD = METHOD_LABELS;
  label = actionLabel;

  id = '';
  data = signal<Detail | null>(null);
  loading = signal(true);
  error = signal('');
  busy = signal(false);

  modal = signal<'' | 'credits' | 'plan'>('');
  formError = signal('');
  credits = { channel: 'sms' as 'sms' | 'whatsapp', mode: 'add' as 'add' | 'remove', amount: 100, reason: '' };
  planForm = { plan: 'starter', expiresAt: '' };

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.load();
  }

  load() {
    this.svc.user(this.id).subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: (e) => { this.error.set(apiError(e, 'Utilisateur introuvable')); this.loading.set(false); },
    });
  }

  detail(a: ActivityItem): string {
    return Object.entries(a.meta ?? {}).filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object')
      .map(([k, v]) => `${k}: ${v}`).join(' · ');
  }

  async toggleStatus() {
    const u = this.data()!.user;
    const suspend = u.status !== 'inactive';
    const ok = await this.confirm.confirm({
      title: suspend ? 'Suspendre ce compte ?' : 'Réactiver ce compte ?',
      message: suspend
        ? `${u.name} sera déconnecté immédiatement et ne pourra plus se connecter ni envoyer de messages.`
        : `${u.name} pourra de nouveau se connecter.`,
      confirmText: suspend ? 'Suspendre' : 'Réactiver',
      danger: suspend,
    });
    if (!ok) return;
    this.run(this.svc.setStatus(this.id, suspend ? 'inactive' : 'active'), suspend ? 'Compte suspendu' : 'Compte réactivé');
  }

  async toggleAdmin() {
    const u = this.data()!.user;
    const ok = await this.confirm.confirm({
      title: u.isPlatformAdmin ? "Retirer le droit d'administrateur ?" : 'Nommer administrateur de la plateforme ?',
      message: u.isPlatformAdmin
        ? `${u.name} n'aura plus accès à cet espace.`
        : `${u.name} verra TOUS les utilisateurs, achats et activités de la plateforme.`,
      confirmText: 'Confirmer',
      danger: !u.isPlatformAdmin,
    });
    if (!ok) return;
    this.run(this.svc.setAdmin(this.id, !u.isPlatformAdmin), 'Droits mis à jour');
  }

  openCredits() { this.credits = { channel: 'sms', mode: 'add', amount: 100, reason: '' }; this.formError.set(''); this.modal.set('credits'); }
  openPlan() {
    const u = this.data()!.user;
    this.planForm = { plan: u.plan, expiresAt: u.planExpiresAt ? u.planExpiresAt.slice(0, 10) : '' };
    this.formError.set(''); this.modal.set('plan');
  }

  saveCredits() {
    const n = Math.floor(Number(this.credits.amount));
    if (!n || n < 1) { this.formError.set('Saisissez un nombre de crédits supérieur à 0'); return; }
    if (this.credits.reason.trim().length < 3) { this.formError.set('Indiquez un motif (3 caractères minimum)'); return; }
    this.busy.set(true);
    this.svc.adjustCredits(this.id, this.credits.channel, this.credits.mode === 'add' ? n : -n, this.credits.reason.trim()).subscribe({
      next: () => { this.busy.set(false); this.modal.set(''); this.toast.success('Crédits mis à jour'); this.load(); },
      error: (e) => { this.busy.set(false); this.formError.set(apiError(e)); },
    });
  }

  savePlan() {
    this.busy.set(true);
    this.svc.setPlan(this.id, this.planForm.plan, this.planForm.expiresAt || undefined).subscribe({
      next: () => { this.busy.set(false); this.modal.set(''); this.toast.success('Plan mis à jour'); this.load(); },
      error: (e) => { this.busy.set(false); this.formError.set(apiError(e)); },
    });
  }

  private run(obs: ReturnType<AdminService['setStatus']>, okMsg: string) {
    this.busy.set(true);
    obs.subscribe({
      next: () => { this.busy.set(false); this.toast.success(okMsg); this.load(); },
      error: (e) => { this.busy.set(false); this.toast.error(apiError(e)); },
    });
  }
}
