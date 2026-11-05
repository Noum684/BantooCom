import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CampagnService, Campagn } from '../../../core/services/campagn';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-campagn-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './campagn-detail.html',
  styleUrl: './campagn-detail.css',
})
export class CampagnDetail implements OnInit {
  campagn = signal<Campagn | null>(null);
  loading = signal(true);
  sending = signal(false);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private campagnService: CampagnService,
    private confirm: ConfirmService,
    private toast: ToastService
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.campagnService.getOne(id).subscribe({
      next: (c) => { this.campagn.set(c); this.loading.set(false); },
      error: () => this.router.navigate(['/campaigns']),
    });
  }

  async send() {
    const c = this.campagn();
    if (!c) return;
    const ok = await this.confirm.confirm({
      title: 'Envoyer la campagne',
      message: `Envoyer "${c.name}" à tous vos contacts maintenant ?`,
      confirmText: 'Envoyer',
      cancelText: 'Annuler',
    });
    if (!ok) return;

    this.sending.set(true);
    this.campagnService.send(c.id).subscribe({
      next: (r) => {
        this.toast.success(`✅ ${r.sent} messages envoyés avec succès !`);
        this.sending.set(false);
        this.reload();
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Erreur lors de l\'envoi');
        this.sending.set(false);
      },
    });
  }

  async delete() {
    const c = this.campagn();
    if (!c) return;
    const ok = await this.confirm.confirm({
      title: 'Supprimer la campagne',
      message: `Supprimer "${c.name}" définitivement ? Cette action est irréversible.`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.campagnService.delete(c.id).subscribe({
      next: () => {
        this.toast.success('Campagne supprimée');
        this.router.navigate(['/campaigns']);
      },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  

  reload() {
    const id = this.campagn()?.id;
    if (id) this.campagnService.getOne(id).subscribe(c => this.campagn.set(c));
  }

  get sent() {
    return this.campagn()?.messages?.filter(m => m.status === 'sent').length ?? 0;
  }
  get pending() {
    return this.campagn()?.messages?.filter(m => m.status === 'pending').length ?? 0;
  }
  get failed() {
    return this.campagn()?.messages?.filter(m => m.status === 'failed').length ?? 0;
  }
  get total() {
    return this.campagn()?.messages?.length ?? 0;
  }
  get deliveryRate() {
    return this.total ? Math.round((this.sent / this.total) * 100) : 0;
  }

  statusBadge(s: string) {
    return ({ draft: 'badge-gray', sent: 'badge-success', scheduled: 'badge-blue' } as any)[s] || 'badge-gray';
  }
  statusLabel(s: string) {
    return ({ draft: 'Brouillon', sent: 'Envoyée', scheduled: 'Programmée' } as any)[s] || s;
  }
}
