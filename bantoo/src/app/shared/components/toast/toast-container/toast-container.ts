import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from "../../../../core/services/toast";
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-toast-container',
    imports: [CommonModule, RouterModule],
    templateUrl: './toast-container.html',
    styleUrls: ['./toast-container.css']
})

export class ToastContainer {
    constructor(public toast: ToastService) { }

    iconFor(type: string): string {
        const icons: Record<string, string> = {
            success: 'check_circle',
            error: 'error',
            warning: 'warning',
            info: 'info',
        };
        return icons[type] || 'info';
    }
}
