import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({ 
    selector: 'app-legal-notice', 
    imports: [RouterModule, CommonModule,], 
    templateUrl: './legal-notice.html', 
    styleUrl: './legal-notice.css' 
})
export class LegalNotice {}