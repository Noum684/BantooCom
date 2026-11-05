import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { RoleService } from '../../../core/services/role';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-role-create',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './role-create.html',
  styleUrl: './role-create.css',
})
export class RoleCreate implements OnInit {
  allPermissions = signal<string[]>([]);
  saving = signal(false);
  error = signal('');

  form = { name: '', description: '', permissions: [] as string[] };

  constructor(
    private roleService: RoleService,
    private toast: ToastService,
    private router: Router,
  ) { }

  ngOnInit() {
    this.roleService.getPermissions().subscribe(p => this.allPermissions.set(p));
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

  permissionLabel(perm: string): string {
    const [, action] = perm.split(':');
    return { read: 'Lecture', write: 'Écriture', delete: 'Suppression', send: 'Envoi' }[action] || action;
  }

  objectKeys(obj: Record<string, any>): string[] { return Object.keys(obj); }

  save() {
    if (!this.form.name.trim()) { this.error.set('Nom requis'); return; }
    this.saving.set(true);
    this.error.set('');
    this.roleService.create(this.form).subscribe({
      next: () => {
        this.toast.success('Rôle créé');
        this.router.navigate(['/roles']);
      },
      error: (err: any) => {
        this.error.set(err.error?.message || 'Erreur lors de la création');
        this.saving.set(false);
      },
    });
  }

  cancel() {
    this.router.navigate(['/roles']);
  }
}