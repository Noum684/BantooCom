import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-terms',
  imports: [CommonModule, RouterModule],
  templateUrl: './terms.html',
  styleUrl: './terms.css',
})
export class Terms {
  lastUpdated = '1er septembre 2026';
}