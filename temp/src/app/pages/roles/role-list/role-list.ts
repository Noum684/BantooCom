import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoleService, Role } from '../../../core/services/role';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-role-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './role-list.html',
  styleUrl: './role-list.css',
})
export class RoleList implements OnInit {
  roles = signal<Role[]>([]);
  allPermissions = signal<string[]>([]);
  loading = signal(true);
  showModal = signal(false);
  editingRole = signal<Role | null>(null);
  saving = signal(false);
  error = signal('');
  expandedRole = signal<string | null>(null);

  form = { name: '', description: '', permissions: [] as string[] };

  constructor(
    private roleService: RoleService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) { }

  ngOnInit() {
    this.load();
    // getPermissions() retourne Observable<string[]>
    this.roleService.getPermissions().subscribe(p => this.allPermissions.set(p));
  }

  load() {
    this.loading.set(true);
    this.roleService.getAll().subscribe({
      next: (data) => { this.roles.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate() {
    this.form = { name: '', description: '', permissions: [] };
    this.editingRole.set(null);
    this.error.set('');
    this.showModal.set(true);
  }

  openEdit(r: Role) {
    this.form = { name: r.name, description: r.description || '', permissions: [...(r.permissions || [])] };
    this.editingRole.set(r);
    this.error.set('');
    this.showModal.set(true);
  }

  togglePermission(perm: string) {
    const idx = this.form.permissions.indexOf(perm);
    if (idx >= 0) this.form.permissions.splice(idx, 1);
    else this.form.permissions.push(perm);
  }

  hasPermission(perm: string): boolean { 
    return this.form.permissions.includes(perm); 
  }

  permissionGroups(): Record<string, string[]> {
    const groups: Record<string, string[]> = {};
    this.allPermissions().forEach(p => {
      const [module] = p.split(':');
      if (!groups[module]) groups[module] = [];
      groups[module].push(p);
    });
    return groups;
  }

  save() {
    if (!this.form.name) { 
      this.error.set('Nom requis'); 
      return; 
    }
    this.saving.set(true);
    const editing = this.editingRole();
    const obs = editing
      ? this.roleService.update(editing.id, this.form)
      : this.roleService.create(this.form);
    obs.subscribe({
      next: () => { this.showModal.set(false); this.saving.set(false); this.toast.success(editing ? 'Rôle mis à jour' : 'Rôle créé'); this.load(); },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  async delete(r: Role) {
    if (r.isSystem) { this.toast.error('Les rôles système ne peuvent pas être supprimés'); return; }
    const ok = await this.confirm.confirm({ title: 'Supprimer le rôle', message: `Supprimer "${r.name}" ?`, confirmText: 'Supprimer', danger: true });
    if (!ok) return;
    this.roleService.delete(r.id).subscribe({
      next: () => { this.toast.success('Rôle supprimé'); this.load(); },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  async seed() {
    this.roleService.seed().subscribe({
      next: (r) => { this.toast.success(r.message); this.load(); },
      error: () => this.toast.error('Erreur lors de l\'initialisation'),
    });
  }

  toggleExpand(id: string) { this.expandedRole.update(v => v === id ? null : id); }

  permissionLabel(perm: string): string {
    const [, action] = perm.split(':');
    return { read: 'Lecture', write: 'Écriture', delete: 'Suppression', send: 'Envoi' }[action] || action;
  }

  permissionCount(r: Role): number { 
    return r.permissions?.length ?? 0; 
  }
  rolePermissions(r: Role): string[] { 
    return r.permissions ?? []; 
  }

  closeModal() { 
    this.showModal.set(false); 
    this.error.set(''); 
  }
  objectKeys(obj: Record<string, any>): string[] { 
    return Object.keys(obj); 
  }
}
