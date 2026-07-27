import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TemplateService, Template, SMS_MAX_LENGTH } from '../../../core/services/template';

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

  constructor(private route: ActivatedRoute, private router: Router, private templateService: TemplateService) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.templateService.getOne(id).subscribe({
      next: (t) => { this.template.set(t); this.loading.set(false); },
      error: () => this.router.navigate(['/templates']),
    });
  }

  delete() {
    const t = this.template();
    if (!t || !confirm(`Supprimer "${t.name}" ?`)) return;
    this.templateService.delete(t.id).subscribe(() => this.router.navigate(['/templates']));
  }

  get isSms() { return this.template()?.type === 'sms'; }
}
