import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { UserService } from '../../../core/services/user';
import { ToastService } from '../../../core/services/toast';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private auth = inject(Auth);
  private userService = inject(UserService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  saving = signal(false);

  form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  get user() {
    return this.auth.currentUser();
  }

  constructor() {
    const u = this.user;
    if (u) {
      this.form.patchValue({ name: u.name });
    }
  }

  save() {
    const u = this.user;
    if (!u || this.form.invalid) return;
    this.saving.set(true);
    this.userService.update(u.userId, { name: this.form.value.name }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Profil mis à jour avec succès');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Impossible de mettre à jour le profil');
      },
    });
  }

  get f() {
    return this.form.controls;
  }
}
