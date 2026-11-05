import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SettingsService } from '../../../core/services/setting';

@Component({
  selector: 'app-google-callback',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a">
      <div style="text-align:center;color:#fff">
        <div style="width:48px;height:48px;border:4px solid #2563eb;border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto 16px"></div>
        <p style="color:rgba(255,255,255,0.7);font-size:14px">Connexion en cours…</p>
      </div>
    </div>
    <style>@keyframes spin{to{transform:rotate(360deg)}}</style>
  `,
})
export class GoogleCallback implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private settings: SettingsService,
  ) { }

  ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (token) {
      localStorage.setItem('bantoo_token', token);
      this.settings.postLoginTarget().subscribe((url) => this.router.navigateByUrl(url));
    } else {
      this.router.navigate(['/login'], { queryParams: { error: 'google_failed' } });
    }
  }
}