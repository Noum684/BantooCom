import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GroupService, Group } from '../../../core/services/group';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';
import { ContactService } from '../../../core/services/contact';

@Component({
  selector: 'app-group-list',
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe],
  templateUrl: './group-list.html',
  styleUrl: './group-list.css',
})
export class GroupList implements OnInit {
  groups = signal<Group[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editingGroup = signal<Group | null>(null);
  saving = signal(false);
  error = signal('');
  showAddModal = signal(false);
  searchAdd = signal('');
  selectedIds = signal<Set<string>>(new Set());
  adding = signal(false);
  group = signal<Group | null>(null);

  form = { name: '', description: '' };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupService: GroupService,
    private confirm: ConfirmService,
    private toast: ToastService,
    private contactService: ContactService,
  ) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadGroup(id);
    this.groupService.getAll().subscribe({
      next: (data) => { this.groups.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  loadGroup(id: string) {
    this.loading.set(true);
    this.groupService.getOne(id).subscribe({
      next: (g) => { this.group.set(g); this.loading.set(false); },
      error: () => this.router.navigate(['/groups']),
    });
  }

  openAddModal() {
    this.selectedIds.set(new Set());
    this.searchAdd.set('');
    this.showAddModal.set(true);
  }
  addSelected() {
    const ids = Array.from(this.selectedIds());
    if (!ids.length) return;
    this.adding.set(true);
    this.groupService.addContacts(this.group()!.id, ids).subscribe({
      next: (res) => {
        this.toast.success(`${res.added} contact(s) ajouté(s)`);
        this.showAddModal.set(false);
        this.adding.set(false);
        this.loadGroup(this.group()!.id);
      },
      error: () => { this.toast.error('Erreur lors de l\'ajout'); this.adding.set(false); },
    });
  }


  openEdit(g: Group) {
    this.form = { name: g.name, description: g.description || '' };
    this.editingGroup.set(g);
    this.error.set('');
    this.showModal.set(true);
  }

  save() {
    if (!this.form.name) { this.error.set('Nom requis'); return; }
    this.saving.set(true);
    const editing = this.editingGroup();
    if (!editing) return;
    this.groupService.update(editing.id, this.form).subscribe({
      next: () => {
        this.showModal.set(false);
        this.saving.set(false);
        this.toast.success('Groupe mis à jour');
        this.load();
      },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  async delete(g: Group) {
    const ok = await this.confirm.confirm({
      title: 'Supprimer le groupe',
      message: `Supprimer le groupe "${g.name}" ? Les contacts ne seront pas supprimés.`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.groupService.delete(g.id).subscribe({
      next: () => { this.toast.success('Groupe supprimé'); this.load(); },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  contactCount(g: Group): number {
    return g.groupContactEntities?.length ?? 0;
  }

  closeModal() { this.showModal.set(false); this.error.set(''); }
}