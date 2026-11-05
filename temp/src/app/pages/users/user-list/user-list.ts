import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { User, UserService } from '../../../core/services/user';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-user-list',
  imports: [CommonModule, RouterModule],
  templateUrl: './user-list.html',
  // Même habillage que la liste des groupes, complété par user-list.css.
  styleUrls: ['../../groups/group-list/group-list.css', './user-list.css'],
})
export class UserList implements OnInit {
  private userService = inject(UserService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  users = signal<User[]>([]);
  loading = signal(true);
  busyId = signal<string | null>(null);

  isAdmin = computed(() => this.users().some((u) => u.isMe && u.role === 'ADMIN'));

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.userService.getAll().subscribe({
      next: (data) => { this.users.set(data); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.toast.error(err.error?.message || 'Impossible de charger les utilisateurs');
      },
    });
  }

  initial(u: User) {
    return (u.name?.trim()[0] || '?').toUpperCase();
  }

  toggle(u: User) {
    this.busyId.set(u.id);
    this.userService.toggleStatus(u.id).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((x) => (x.id === u.id ? { ...x, status: res.status } : x)));
        this.toast.success(res.status === 'inactive' ? 'Utilisateur désactivé' : 'Utilisateur réactivé');
        this.busyId.set(null);
      },
      error: (err) => { this.toast.error(err.error?.message || 'Action impossible'); this.busyId.set(null); },
    });
  }

  async remove(u: User) {
    const ok = await this.confirm.confirm({
      title: "Retirer de l'équipe",
      message: `Retirer "${u.name}" de l'entreprise ? Son compte ne sera pas supprimé.`,
      confirmText: 'Retirer',
      danger: true,
    });
    if (!ok) return;
    this.userService.delete(u.id).subscribe({
      next: () => { this.toast.success('Utilisateur retiré'); this.load(); },
      error: (err) => this.toast.error(err.error?.message || 'Erreur lors du retrait'),
    });
  }
}
