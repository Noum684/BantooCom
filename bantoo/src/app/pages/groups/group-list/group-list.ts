import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GroupService, Group } from '../../../core/services/group';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
import { RouterModule } from '@angular/router';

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

  form = { name: '', description: '' };

  constructor(
    private groupService: GroupService
  ) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.groupService.getAll().subscribe({
      next: (data) => { this.groups.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate() {
    this.form = { name: '', description: '' };
    this.editingGroup.set(null);
    this.error.set('');
    this.showModal.set(true);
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
    const obs = editing
      ? this.groupService.update(editing.id, this.form)
      : this.groupService.create(this.form);

    obs.subscribe({
      next: () => { this.showModal.set(false); this.saving.set(false); this.load(); },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  delete(g: Group) {
    if (!confirm(`Supprimer le groupe "${g.name}" ?`)) return;
    this.groupService.delete(g.id).subscribe(() => this.load());
  }

  contactCount(g: Group): number {
    return g.groupContactEntities?.length ?? 0;
  }

  closeModal() { this.showModal.set(false); this.error.set(''); }
}