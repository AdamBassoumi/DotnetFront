import { Routes } from '@angular/router';

import { BookFormPage } from './pages/book-form.page';
import { MembersPage } from './pages/members.page';
import { ShelvesPage } from './pages/shelves.page';

export const routes: Routes = [
  { path: '', component: ShelvesPage },
  { path: 'books/new', title: 'Add a book', component: BookFormPage },
  { path: 'books/:id/edit', title: 'Edit a book', component: BookFormPage },
  { path: 'members', title: 'Members', component: MembersPage },
  { path: '**', redirectTo: '' },
];
