import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RoleService, Role } from '../../../core/services/role';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-role-detail',
  imports: [CommonModule, FormsModule],
  templateUrl: './role-detail.html',
  styleUrl: './role-detail.css',
})
export class RoleDetail implements OnInit {
  role = signal<Role | null>(null);
  allPermissions = signal<string[]>([]);
  loading = signal(true);
  editing = signal(false);
  saving = signal(false);
  error = signal('');
  form = { name: '', description: '', permissions: [] as string[] };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roleService: RoleService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.roleService.getOne(id).subscribe({
      next: (r) => { 
        this.role.set(r); 
        this.resetForm(r); 
        this.loading.set(false); 
      },
      error: () => this.router.navigate(['/roles']),
    });
    this.roleService.getPermissions().subscribe(p => this.allPermissions.set(p));
  }

  resetForm(r: Role) {
    this.form = { 
      name: r.name, 
      description: r.description || '', 
      permissions: [...(r.permissions || [])] 
    };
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
    this.roleService.update(
      this.role()!.id, 
      this.form).subscribe({
      next: (r) => { 
        this.role.set(r); 
        this.editing.set(false); 
        this.saving.set(false); 
        this.error.set(''); 
        this.toast.success('Rôle mis à jour'); 
      },
      error: (err) => { 
        this.error.set(err.error?.message || 'Erreur'); 
        this.saving.set(false); 
      },
    });
  }

  async delete() {
    const r = this.role();
    if (!r) return;
    if (r.isSystem) { 
      this.toast.error('Les rôles système ne peuvent pas être supprimés'); 
      return; 
    }
    const ok = await this.confirm.confirm(
      { title: 'Supprimer le rôle', 
        message: `Supprimer "${r.name}" ?`, 
        confirmText: 'Supprimer', 
        danger: true }
      );
    if (!ok) return;
    this.roleService.delete(r.id).subscribe({
      next: () => { 
        this.toast.success('Rôle supprimé'); 
        this.router.navigate(['/roles']); 
      },
      error: () => this.toast.error('Erreur'),
    });
  }

  cancelEdit() { 
    const r = this.role(); 
    if (r) this.resetForm(r); 
    this.editing.set(false); 
    this.error.set(''); 
  }

  permissionLabel(perm: string): string {
    const [, action] = perm.split(':');
    return { 
      read: 'Lecture', 
      write: 'Écriture', 
      delete: 'Suppression', 
      send: 'Envoi' 
    }[action] || action;
  }

  objectKeys(obj: Record<string, any>): string[] { 
    return Object.keys(obj); 
  }
}