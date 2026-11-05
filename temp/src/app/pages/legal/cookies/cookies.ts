import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-cookies', 
    imports: [RouterModule, CommonModule],
    templateUrl: './cookies.html', 
    styleUrl: './cookies.css'
}) export class Cookies { }