import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { User, UserService } from '../../../core/services/user';
import { SettingsService } from '../../../core/services/setting';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-user-detail',
  imports: [CommonModule, RouterModule],
  templateUrl: './user-detail.html',
  // Même habillage que le détail d'un groupe, complété par user-detail.css.
  styleUrls: ['../../groups/group-detail/group-detail.css', './user-detail.css'],
})
export class UserDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private settings = inject(SettingsService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  user = signal<User | null>(null);
  loading = signal(true);
  viewerIsAdmin = signal(false);
  busy = signal(false);

  ngOnInit() {
    // Mon rôle dans l'entreprise détermine les actions proposées.
    this.settings.getCompany().subscribe({
      next: (c) => this.viewerIsAdmin.set(c.role === 'ADMIN'),
      error: () => this.viewerIsAdmin.set(false),
    });
    this.load();
  }

  load() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/users']); return; }
    this.loading.set(true);
    this.userService.getOne(id).subscribe({
      next: (u) => { this.user.set(u); this.loading.set(false); },
      error: () => { this.user.set(null); this.loading.set(false); },
    });
  }

  get initial() {
    return (this.user()?.name?.trim()[0] || '?').toUpperCase();
  }

  toggle() {
    const u = this.user();
    if (!u) return;
    this.busy.set(true);
    this.userService.toggleStatus(u.id).subscribe({
      next: (res) => {
        this.user.set({ ...u, status: res.status });
        this.toast.success(res.status === 'inactive' ? 'Utilisateur désactivé' : 'Utilisateur réactivé');
        this.busy.set(false);
      },
      error: (err) => { this.toast.error(err.error?.message || 'Action impossible'); this.busy.set(false); },
    });
  }

  async remove() {
    const u = this.user();
    if (!u) return;
    const ok = await this.confirm.confirm({
      title: "Retirer de l'équipe",
      message: `Retirer "${u.name}" de l'entreprise ? Son compte ne sera pas supprimé.`,
      confirmText: 'Retirer',
      danger: true,
    });
    if (!ok) return;
    this.userService.delete(u.id).subscribe({
      next: () => { this.toast.success('Utilisateur retiré'); this.router.navigate(['/users']); },
      error: (err) => this.toast.error(err.error?.message || 'Erreur lors du retrait'),
    });
  }
}
