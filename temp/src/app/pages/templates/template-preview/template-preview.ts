import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TemplateService, Template, SMS_MAX_LENGTH } from '../../../core/services/template';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-template-preview',
  imports: [CommonModule, RouterLink],
  templateUrl: './template-preview.html',
  styleUrl: './template-preview.css',
})
export class TemplatePreview implements OnInit {
  readonly SMS_MAX = SMS_MAX_LENGTH;
  template = signal<Template | null>(null);
  loading = signal(true);

  constructor(
    private route: ActivatedRoute, 
    private router: Router, 
    private templateService: TemplateService,
    private confirm : ConfirmService,
    private toast : ToastService
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.templateService.getOne(id).subscribe({
      next: (t) => { this.template.set(t); this.loading.set(false); },
      error: () => this.router.navigate(['/templates']),
    });
  }

  async delete() {
    const c = this.template();
    if (!c) return;
    const ok = await this.confirm.confirm({
      title: 'Supprimer la campagne',
      message: `Supprimer "${c.name}" définitivement ? Cette action est irréversible.`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.templateService.delete(c.id).subscribe({
      next: () => {
        this.toast.success('Campagne supprimée');
        this.router.navigate(['/campaigns']);
      },
      error: () => this.toast.error('Erreur lors de la suppression'),
    });
  }

  get isSms() { return this.template()?.type === 'sms'; }
}
