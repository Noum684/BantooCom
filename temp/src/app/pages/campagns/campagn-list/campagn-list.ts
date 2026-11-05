import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CampagnService, Campagn } from '../../../core/services/campagn';
import { TemplateService, Template } from '../../../core/services/template';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

const PAGE_SIZE = 8;

@Component({
  selector: 'app-campagn-list',
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe],
  templateUrl: './campagn-list.html',
  styleUrl: './campagn-list.css',
})
export class CampagnList implements OnInit {
  campagns = signal<Campagn[]>([]);
  templates = signal<Template[]>([]);
  loading = signal(true);
  showModal = signal(false);
  saving = signal(false);
  error = signal('');

  // Recherche & filtres
  search = signal('');
  filterStatus = signal('');
  filterType = signal('');

  // Pagination
  page = signal(1);

  form = { name: '', type: 'sms', message: '', templateId: '' };

  constructor(
    private campagnService: CampagnService,
    private templateService: TemplateService,
    private router: Router,
    private confirm : ConfirmService,
    private toast : ToastService
  ) { }

  ngOnInit() {
    this.load();
    this.templateService.getAll().subscribe(t => this.templates.set(t));
  }

  load() {
    this.loading.set(true);
    this.campagnService.getAll().subscribe({
      next: (data) => { this.campagns.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  /** Recalcule la liste filtrée à chaque changement de recherche/filtres */
  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const status = this.filterStatus();
    const type = this.filterType();

    return this.campagns().filter(c => {
      const matchesSearch = !q || c.name.toLowerCase().includes(q);
      const matchesStatus = !status || c.status === status;
      const matchesType = !type || c.type === type;
      return matchesSearch && matchesStatus && matchesType;
    });
  });

  /** Page courante extraite de la liste filtrée */
  paginated = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));

  /** Revenir à la page 1 dès que recherche ou filtres changent */
  onSearch() {
    this.page.set(1);
  }

  openCreate() {
    this.form = { name: '', type: 'sms', message: '', templateId: '' };
    this.error.set('');
    this.showModal.set(true);
  }

  save() {
    if (!this.form.name || !this.form.templateId) {
      this.error.set('Nom et template requis');
      return;
    }
    this.saving.set(true);
    this.campagnService.create(this.form as any).subscribe({
      next: (c) => {
        this.showModal.set(false);
        this.saving.set(false);
        this.router.navigate(['/campaigns', c.id]);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur');
        this.saving.set(false);
      },
    });
  }

  async send(c: Campagn) {
    const ok = await this.confirm.confirm({
      title: 'Envoyer la campagne',
      message: `Envoyer "${c.name}" à tous vos contacts maintenant ?`,
      confirmText: 'Envoyer',
    });
    if (!ok) return;
    this.campagnService.send(c.id).subscribe({
      next: (r) => { this.toast.success(`${r.sent} messages envoyés !`); this.load(); },
      error: (err) => this.toast.error(err.error?.message || 'Erreur lors de l\'envoi'),
    });
  }

  async delete(c: Campagn) {
    const ok = await this.confirm.confirm({
      title: 'Supprimer la campagne',
      message: `Supprimer "${c.name}" ? Cette action est irréversible.`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.campagnService.delete(c.id).subscribe({
      next: () => { this.toast.success('Campagne supprimée'); this.load(); },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  goToDetail(c: Campagn) {
    this.router.navigate(['/campaigns', c.id]);
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = {
      draft: 'badge-gray', sent: 'badge-success', scheduled: 'badge-blue',
    };
    return map[status] || 'badge-gray';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      draft: 'Brouillon', sent: 'Envoyée', scheduled: 'Programmée',
    };
    return map[status] || status;
  }

  closeModal() { 
    this.showModal.set(false); 
    this.error.set(''); 
  }
}
