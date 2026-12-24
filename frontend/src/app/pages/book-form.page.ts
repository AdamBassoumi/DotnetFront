import { NgFor } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Library } from '../core/library.service';
import { BookForm } from '../core/models';
import { Notices } from '../core/notices.service';

/** Adds a book, or edits the one in the address. */
@Component({
  standalone: true,
  imports: [FormsModule, NgFor, RouterLink],
  template: `
    <main class="mx-auto max-w-[38rem] px-5 pb-16 pt-9">
      <h1 class="mb-6">{{ id ? 'Edit the book' : 'Add a book' }}</h1>
      <form #form="ngForm" class="grid gap-[1.1rem]" (ngSubmit)="save()">
        <label>Title <input class="field" name="title" maxlength="200" required [(ngModel)]="book.title" /></label>
        <label>Author <input class="field" name="author" maxlength="120" list="authors" required [(ngModel)]="book.author" /></label>
        <label>Genre <input class="field" name="genre" maxlength="60" list="genres" required [(ngModel)]="book.genre" /></label>
        <label>
          Description
          <textarea class="field" name="description" rows="4" maxlength="2000" [(ngModel)]="book.description"></textarea>
        </label>
        <p class="flex gap-[0.6rem]">
          <button class="btn btn-main" [disabled]="form.invalid">Save</button>
          <a class="btn" routerLink="/">Cancel</a>
        </p>
      </form>
      <datalist id="authors"><option *ngFor="let author of authors" [value]="author"></option></datalist>
      <datalist id="genres"><option *ngFor="let genre of genres" [value]="genre"></option></datalist>
    </main>
  `,
})
export class BookFormPage implements OnInit {
  id: number | null = null;
  book: BookForm = { title: '', author: '', genre: '', description: '' };
  authors: string[] = [];
  genres: string[] = [];

  constructor(
    private library: Library,
    private notices: Notices,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.params['id']) || null;
    this.library.books().subscribe({
      next: (books) => {
        this.authors = [...new Set(books.map((book) => book.author))].sort();
        this.genres = [...new Set(books.map((book) => book.genre))].sort();
        const current = books.find((book) => book.id === this.id);
        if (current) {
          const { title, author, genre, description } = current;
          this.book = { title, author, genre, description };
        } else if (this.id) {
          this.router.navigate(['/']);
        }
      },
      error: () => this.notices.error('The library is not answering. Try again in a moment.'),
    });
  }

  save(): void {
    this.library.saveBook(this.id, this.book).subscribe(() => {
      this.notices.success(`“${this.book.title}” is saved.`);
      this.router.navigate(['/']);
    });
  }
}
