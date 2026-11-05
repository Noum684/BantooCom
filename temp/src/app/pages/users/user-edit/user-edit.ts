import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { User, UserService } from '../../../core/services/user';
import { SettingsService } from '../../../core/services/setting';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-user-edit',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-edit.html',
  // Même habillage que « Nouveau groupe », complété par user-edit.css.
  styleUrls: ['../../groups/group-create/group-create.css', './user-edit.css'],
})
export class UserEdit implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private settings = inject(SettingsService);
  private toast = inject(ToastService);

  user = signal<User | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  /** Vrai si je suis admin ET que je modifie quelqu'un d'autre : rôle et statut modifiables. */
  canManage = signal(false);

  form = { name: '', role: 'MEMBER' as 'ADMIN' | 'MEMBER', status: 'active' as 'active' | 'inactive' };

  private id = '';

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!this.id) { this.router.navigate(['/users']); return; }

    this.userService.getOne(this.id).subscribe({
      next: (u) => {
        this.user.set(u);
        this.form = {
          name: u.name,
          role: u.role === 'ADMIN' ? 'ADMIN' : 'MEMBER',
          status: u.status === 'inactive' ? 'inactive' : 'active',
        };
        this.loading.set(false);
        if (!u.isMe) {
          this.settings.getCompany().subscribe({
            next: (c) => this.canManage.set(c.role === 'ADMIN'),
            error: () => this.canManage.set(false),
          });
        }
      },
      error: () => { this.user.set(null); this.loading.set(false); },
    });
  }

  save() {
    const name = this.form.name.trim();
    if (name.length < 2) { this.error.set('Le nom est requis (2 caractères minimum)'); return; }

    const payload: { name: string; role?: 'ADMIN' | 'MEMBER'; status?: 'active' | 'inactive' } = { name };
    if (this.canManage()) {
      payload.role = this.form.role;
      payload.status = this.form.status;
    }

    this.saving.set(true);
    this.error.set('');
    this.userService.update(this.id, payload).subscribe({
      next: () => {
        this.toast.success('Utilisateur mis à jour');
        this.router.navigate(['/users', this.id]);
      },
      error: (err) => {
        const m = err?.error?.message;
        this.error.set((Array.isArray(m) ? m.join(' · ') : m) || 'Erreur lors de la mise à jour');
        this.saving.set(false);
      },
    });
  }

  cancel() {
    this.router.navigate(this.id ? ['/users', this.id] : ['/users']);
  }
}
