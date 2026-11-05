import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PermissionService, Permission } from '../../../core/services/permission';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-permission-list',
  imports: [CommonModule],
  templateUrl: './permission-list.html',
  styleUrl: './permission-list.css',
})
export class PermissionList implements OnInit {
  permissions = signal<Permission[]>([]);
  loading = signal(true);

  constructor(
    private permService: PermissionService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.permService.getAll().subscribe({
      next: (data) => { this.permissions.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  async delete(p: Permission) {
    const ok = await this.confirm.confirm({
      title: 'Supprimer la permission',
      message: `Supprimer "${p.name}" ?`,
      confirmText: 'Supprimer', danger: true,
    });
    if (!ok) return;
    this.permService.delete(p.id).subscribe({
      next: () => { this.toast.success('Permission supprimée'); this.load(); },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  groups(): Record<string, Permission[]> {
    const g: Record<string, Permission[]> = {};
    this.permissions().forEach(p => {
      if (!g[p.module]) g[p.module] = [];
      g[p.module].push(p);
    });
    return g;
  }

  objectKeys(obj: Record<string, any>): string[] { return Object.keys(obj); }
}