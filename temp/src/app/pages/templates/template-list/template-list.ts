import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TemplateService, Template } from '../../../core/services/template';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';

@Component({
  selector: 'app-template-list',
  imports: [CommonModule, RouterModule, TranslatePipe],
  templateUrl: './template-list.html',
  styleUrl: './template-list.css',
})
export class TemplateList implements OnInit {
  templates = signal<Template[]>([]);
  loading = signal(true);
  filter = signal<'all' | 'sms' | 'whatsapp'>('all');

  constructor(private templateService: TemplateService, private router: Router) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.templateService.getAll().subscribe({
      next: (data) => { this.templates.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  get filtered(): Template[] {
    const f = this.filter();
    if (f === 'all') return this.templates();
    return this.templates().filter(t => t.type === f);
  }

  count(type: string): number {
    if (type === 'all') return this.templates().length;
    return this.templates().filter(t => t.type === type).length;
  }

  goToCreate() {
    this.router.navigate(['/templates/create']);
  }
  goToPreview(t: Template) {
    this.router.navigate(['/templates', t.id]);
  }

  delete(t: Template, event: Event) {
    event.stopPropagation();
    if (!confirm(`Supprimer le template "${t.name}" ?`)) return;
    this.templateService.delete(t.id).subscribe(() => this.load());
  }
}
