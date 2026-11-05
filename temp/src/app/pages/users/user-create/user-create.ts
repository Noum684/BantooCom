import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../../core/services/user';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-user-create',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-create.html',
  // Même habillage que « Nouveau groupe », complété par user-create.css.
  styleUrls: ['../../groups/group-create/group-create.css', './user-create.css'],
})
export class UserCreate {
  private userService = inject(UserService);
  private toast = inject(ToastService);
  private router = inject(Router);

  saving = signal(false);
  error = signal('');
  showPassword = signal(false);

  form = { name: '', email: '', password: '', role: 'MEMBER' as 'ADMIN' | 'MEMBER' };

  save() {
    const name = this.form.name.trim();
    const email = this.form.email.trim();
    if (name.length < 2) return this.error.set('Le nom est requis (2 caractères minimum)');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return this.error.set('Adresse e-mail invalide');
    if (this.form.password.length < 6) return this.error.set('Mot de passe : 6 caractères minimum');

    this.saving.set(true);
    this.error.set('');
    this.userService.create({ name, email, password: this.form.password, role: this.form.role }).subscribe({
      next: (u) => {
        this.toast.success('Utilisateur ajouté à l\'équipe');
        this.router.navigate(['/users', u.id]);
      },
      error: (err) => {
        const m = err?.error?.message;
        this.error.set((Array.isArray(m) ? m.join(' · ') : m) || 'Erreur lors de la création');
        this.saving.set(false);
      },
    });
  }

  cancel() {
    this.router.navigate(['/users']);
  }
}
