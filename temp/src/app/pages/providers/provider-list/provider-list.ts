import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProviderService, Provider } from '../../../core/services/provider';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-provider-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './provider-list.html',
  styleUrl: './provider-list.css',
})
export class ProviderList implements OnInit {
  providers = signal<Provider[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editingProvider = signal<Provider | null>(null);
  saving = signal(false);
  error = signal('');
  showKey = signal<Record<string, boolean>>({});

  form = { name: '', type: 'sms', apiKey: '', apiSecret: '', isActive: true };

  constructor(
    private providerService: ProviderService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.providerService.getAll().subscribe({
      next: (data) => { this.providers.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate() {
    this.form = { name: '', type: 'sms', apiKey: '', apiSecret: '', isActive: true };
    this.editingProvider.set(null);
    this.error.set('');
    this.showModal.set(true);
  }

  openEdit(p: Provider) {
    this.form = { name: p.name, type: p.type, apiKey: p.apiKey || '', apiSecret: p.apiSecret || '', isActive: p.isActive };
    this.editingProvider.set(p);
    this.error.set('');
    this.showModal.set(true);
  }

  save() {
    if (!this.form.name || !this.form.apiKey) { this.error.set('Nom et clé API requis'); return; }
    this.saving.set(true);
    const editing = this.editingProvider();
    const obs = editing
      ? this.providerService.update(editing.id, this.form)
      : this.providerService.create(this.form);
    obs.subscribe({
      next: () => {
        this.showModal.set(false);
        this.saving.set(false);
        this.toast.success(editing ? 'Provider mis à jour' : 'Provider ajouté');
        this.load();
      },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  async delete(p: Provider) {
    const ok = await this.confirm.confirm({
      title: 'Supprimer le provider',
      message: `Supprimer "${p.name}" ? Les campagnes liées ne seront plus envoyées.`,
      confirmText: 'Supprimer', danger: true,
    });
    if (!ok) return;
    this.providerService.delete(p.id).subscribe({
      next: () => { this.toast.success('Provider supprimé'); this.load(); },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  setDefault(p: Provider) {
    this.providerService.setDefault(p.id).subscribe({
      next: () => { this.toast.success(`"${p.name}" défini comme provider par défaut`); this.load(); },
      error: () => this.toast.error('Erreur'),
    });
  }

  toggleKey(id: string) {
    this.showKey.update(k => ({ ...k, [id]: !k[id] }));
  }

  typeLabel(type: string): string {
    return { sms: 'SMS', whatsapp: 'WhatsApp', email: 'Email' }[type] || type;
  }

  typeBadge(type: string): string {
    return { sms: 'badge-blue', whatsapp: 'badge-purple', email: 'badge-green' }[type] || 'badge-gray';
  }

  closeModal() { this.showModal.set(false); this.error.set(''); }
}