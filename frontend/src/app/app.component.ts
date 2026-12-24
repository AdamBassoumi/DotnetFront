import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { NoticesComponent } from './shared/notices.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NoticesComponent, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="flex min-h-[4.5rem] flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-coral px-5 py-[0.6rem] desk:px-8">
      <a routerLink="/"><img src="assets/logo.png" alt="ShelfMaster, home" class="w-[8.5rem] desk:w-[10.5rem]" /></a>
      <nav aria-label="Main" class="flex items-center gap-1">
        <a routerLink="/" class="nav-link" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Shelves</a>
        <a routerLink="/members" class="nav-link" routerLinkActive="on">Members</a>
        <a routerLink="/books/new" class="btn ml-2">Add a book</a>
      </nav>
    </header>
    <router-outlet></router-outlet>
    <app-notices></app-notices>
  `,
})
export class AppComponent {}
