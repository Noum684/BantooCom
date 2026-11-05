import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { GroupService } from '../../../core/services/group';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-group-create',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './group-create.html',
  styleUrl: './group-create.css',
})
export class GroupCreate {
  saving = signal(false);
  error = signal('');

  form = { name: '', description: '' };

  constructor(
    private groupService: GroupService,
    private toast: ToastService,
    private router: Router,
  ) { }

  save() {
    if (!this.form.name.trim()) {
      this.error.set('Le nom du groupe est requis');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.groupService.create(this.form).subscribe({
      next: (group) => {
        this.toast.success('Groupe créé avec succès');
        this.router.navigate(['/groups', group.id]);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de la création');
        this.saving.set(false);
      },
    });
  }

  cancel() {
    this.router.navigate(['/groups']);
  }
}