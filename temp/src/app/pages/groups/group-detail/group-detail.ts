import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GroupService, Group } from '../../../core/services/group';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-group-detail',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './group-detail.html',
  styleUrl: './group-detail.css',
})
export class GroupDetail implements OnInit {
  group    = signal<Group | null>(null);
  loading  = signal(true);
  editing  = signal(false);
  saving   = signal(false);
  error    = signal('');
  removingId = signal<string | null>(null);
  form = { name: '', description: '' };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupService: GroupService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.loadGroup(id);
  }

  loadGroup(id: string) {
    this.loading.set(true);
    this.groupService.getOne(id).subscribe({
      next: (g) => {
        this.group.set(g);
        this.form = { name: g.name, description: g.description || '' };
        this.loading.set(false);
      },
      error: () => this.router.navigate(['/groups']),
    });
  }

  save() {
    if (!this.form.name.trim()) { this.error.set('Le nom est requis'); return; }
    this.saving.set(true);
    this.groupService.update(this.group()!.id, this.form).subscribe({
      next: (g) => {
        this.group.set(g);
        this.editing.set(false);
        this.saving.set(false);
        this.error.set('');
        this.toast.success('Groupe mis à jour');
      },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  async delete() {
    const g = this.group();
    if (!g) return;
    const ok = await this.confirm.confirm({
      title: 'Supprimer le groupe',
      message: `Supprimer "${g.name}" ? Les contacts ne seront pas supprimés.`,
      confirmText: 'Supprimer', danger: true,
    });
    if (!ok) return;
    this.groupService.delete(g.id).subscribe({
      next: () => { this.toast.success('Groupe supprimé'); this.router.navigate(['/groups']); },
      error: () => this.toast.error('Erreur'),
    });
  }

  async removeContact(contactId: string, contactName: string) {
    const ok = await this.confirm.confirm({
      title: 'Retirer le contact',
      message: `Retirer ${contactName} du groupe ?`,
      confirmText: 'Retirer', danger: true,
    });
    if (!ok) return;
    this.removingId.set(contactId);
    this.groupService.removeContact(this.group()!.id, contactId).subscribe({
      next: () => {
        this.toast.success('Contact retiré');
        this.removingId.set(null);
        this.loadGroup(this.group()!.id);
      },
      error: () => { this.toast.error('Erreur'); this.removingId.set(null); },
    });
  }

  get contactCount(): number {
    return this.group()?.groupContactEntities?.length ?? 0;
  }

  cancelEdit() {
    const g = this.group();
    if (g) this.form = { name: g.name, description: g.description || '' };
    this.editing.set(false);
    this.error.set('');
  }
}
