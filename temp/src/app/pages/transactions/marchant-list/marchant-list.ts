import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Marchant, MarchantService } from '../../../core/services/marchant';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';
import { SectionTabs } from '../../../shared/components/section-tabs/section-tabs';
import { apiError, isNoCompany, money } from '../../../shared/utils/format';
import { TRANSACTIONS_TABS } from '../../../shared/utils/tabs';

@Component({
  selector: 'app-marchant-list',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs],
  templateUrl: './marchant-list.html',
  styleUrls: ['../../../shared/styles/data-pages.css'],
})
export class MarchantList implements OnInit {
  private svc = inject(MarchantService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  tabs = TRANSACTIONS_TABS;
  money = money;

  items = signal<Marchant[]>([]);
  loading = signal(true);
  error = signal('');
  noCompany = signal(false);

  showForm = signal(false);
  saving = signal(false);
  formError = signal('');
  editing: Marchant | null = null;
  form = { name: '', phone: '', email: '', commissionRate: 5 };

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.list().subscribe({
      next: (l) => { this.items.set(l); this.error.set(''); this.loading.set(false); },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, 'Impossible de charger les marchands'));
        this.loading.set(false);
      },
    });
  }

  openForm(m?: Marchant) {
    this.editing = m ?? null;
    this.form = m
      ? { name: m.name, phone: m.phone ?? '', email: m.email ?? '', commissionRate: m.commissionRate }
      : { name: '', phone: '', email: '', commissionRate: 5 };
    this.formError.set('');
    this.showForm.set(true);
  }

  save() {
    const f = this.form;
    if (f.name.trim().length < 2) return this.formError.set('Le nom est requis (2 caractères minimum)');
    const rate = Number(f.commissionRate);
    if (!(rate >= 0 && rate <= 100)) return this.formError.set('La commission doit être comprise entre 0 et 100 %');

    const payload = { name: f.name.trim(), phone: f.phone.trim() || undefined, email: f.email.trim() || undefined, commissionRate: rate };
    this.saving.set(true);
    this.formError.set('');
    const req = this.editing ? this.svc.update(this.editing.id, payload) : this.svc.create(payload);
    req.subscribe({
      next: () => {
        this.toast.success(this.editing ? 'Marchand mis à jour' : 'Marchand ajouté');
        this.showForm.set(false);
        this.saving.set(false);
        this.load();
      },
      error: (err) => { this.formError.set(apiError(err, "Erreur lors de l'enregistrement")); this.saving.set(false); },
    });
  }

  toggle(m: Marchant) {
    const status = m.status === 'active' ? 'suspended' : 'active';
    this.svc.update(m.id, { status }).subscribe({
      next: () => { this.toast.success(status === 'active' ? 'Marchand réactivé' : 'Marchand suspendu'); this.load(); },
      error: (err) => this.toast.error(apiError(err)),
    });
  }

  async remove(m: Marchant) {
    const ok = await this.confirm.confirm({
      title: 'Supprimer le marchand',
      message: `Supprimer « ${m.name} » ? Impossible s'il a déjà des ventes.`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.svc.remove(m.id).subscribe({
      next: () => { this.toast.success('Marchand supprimé'); this.load(); },
      error: (err) => this.toast.error(apiError(err)),
    });
  }
}
