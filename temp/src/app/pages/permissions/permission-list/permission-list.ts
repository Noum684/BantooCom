import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PermissionService } from '../../../core/services/permission';
import { PermissionInfo } from '../../../core/services/role';

@Component({
  selector: 'app-permission-list',
  imports: [CommonModule, RouterModule],
  templateUrl: './permission-list.html',
  styleUrl: './permission-list.css',
})
export class PermissionList implements OnInit {
  private svc = inject(PermissionService);

  items = signal<PermissionInfo[]>([]);
  loading = signal(true);
  error = signal('');

  groups = computed(() => {
    const map = new Map<string, { label: string; perms: PermissionInfo[] }>();
    for (const p of this.items()) {
      if (!map.has(p.module)) map.set(p.module, { label: p.moduleLabel, perms: [] });
      map.get(p.module)!.perms.push(p);
    }
    return [...map.values()];
  });

  ngOnInit() {
    this.svc.getAll().subscribe({
      next: (r) => { this.items.set(r); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les permissions'); this.loading.set(false); },
    });
  }
}
