import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router} from '@angular/router';
import { PermissionService } from '../../../core/services/permission';
import { ToastService } from '../../../core/services/toast';

const MODULES = ['contacts', 'groups', 'campaigns', 'templates', 'messages', 'providers', 'analytics', 'settings', 'users', 'roles'];
const ACTIONS = ['read', 'write', 'delete', 'send'];

@Component({
  selector: 'app-permission-create',
  imports: [CommonModule, FormsModule],
  templateUrl: './permission-create.html',
  styleUrl: './permission-create.css',
})
export class PermissionCreate {
  saving = signal(false);
  error = signal('');
  modules = MODULES;
  actions = ACTIONS;

  form = { 
    name: '', 
    description: '', 
    module: '', 
    action: '' };

  constructor(
    private permService: PermissionService, 
    private router: Router, 
    private toast: ToastService
  ) { }

  onModuleOrActionChange() {
    if (this.form.module && this.form.action) {
      this.form.name = `${this.form.module}:${this.form.action}`;
    }
  }

  save() {
    if (!this.form.name || !this.form.module || !this.form.action) {
      this.error.set('Tous les champs obligatoires doivent être remplis');
      return;
    }
    this.saving.set(true);
    this.permService.create(this.form).subscribe({
      next: () => { 
        this.toast.success('Permission créée'); 
        this.router.navigate(['/permissions']); 
      },
      error: (err) => { 
        this.error.set(err.error?.message || 'Erreur'); 
        this.saving.set(false); 
      },
    });
  }
}