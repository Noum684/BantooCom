import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Navbar } from '../../components/navbar/navbar';
import { Sidebar } from '../../components/sidebar/sidebar';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from '../../components/toast/confirm-dialog/confirm-dialog';
import { RouterModule } from '@angular/router';
import { ToastContainer } from '../../components/toast/toast-container/toast-container';
import { Footer } from '../../components/footer/footer';
import { LayoutService } from '../../../core/services/layout';

@Component({
  selector: 'app-main-layout',
  imports: [CommonModule, Navbar, Sidebar, RouterOutlet, ConfirmDialog, ToastContainer, RouterModule, Footer],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout {
  layout = inject(LayoutService);

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth <= 768) {
      this.layout.collapsed.set(true);
    }
  }

  get isMobile(): boolean {
    return window.innerWidth <= 768;
  }

  closeMobile() {
    if (this.isMobile) this.layout.collapsed.set(false);
  }

}
