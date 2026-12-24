import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { NoticesComponent } from './shared/notices.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NoticesComponent, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header>
      <a routerLink="/" class="logo"><img src="assets/logo.png" alt="ShelfMaster, home" /></a>
      <nav aria-label="Main">
        <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Shelves</a>
        <a routerLink="/members" routerLinkActive="on">Members</a>
        <a routerLink="/books/new" class="button">Add a book</a>
      </nav>
    </header>
    <router-outlet></router-outlet>
    <app-notices></app-notices>
  `,
})
export class AppComponent {}
