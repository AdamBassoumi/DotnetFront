import { DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Library } from '../core/library.service';
import { Book, Member } from '../core/models';
import { Notices } from '../core/notices.service';
import { arrange, GroupBy, Shelf, spine } from '../core/shelves';

@Component({
  standalone: true,
  imports: [DatePipe, FormsModule, NgClass, NgFor, NgIf, RouterLink],
  template: `
    <main class="library">
      <section>
        <div class="tools">
          <h1>{{ books ? onShelf + ' of ' + books.length + ' books on the shelf' : 'Shelves' }}</h1>
          <input
            type="search"
            aria-label="Search by title, author or member"
            placeholder="Title, author or member"
            [(ngModel)]="search"
            (ngModelChange)="update()"
          />
          <fieldset class="choice" aria-label="Group the shelves by">
            <label><input type="radio" name="group" value="genre" [(ngModel)]="groupBy" (ngModelChange)="update()" />Genre</label>
            <label><input type="radio" name="group" value="author" [(ngModel)]="groupBy" (ngModelChange)="update()" />Author</label>
          </fieldset>
        </div>

        <p *ngIf="failed" class="empty"><strong>The library is not answering</strong>Check that the backend is running.</p>
        <p *ngIf="books && !shelves.length" class="empty">
          <strong>{{ search ? 'No book matches' : 'The shelves are empty' }}</strong>
          <a *ngIf="!search" routerLink="/books/new">Add the first book</a>
          <span *ngIf="search">Try another title, author or member.</span>
        </p>

        <div class="shelves" [class.narrow]="groupBy === 'author'">
          <section *ngFor="let shelf of shelves; trackBy: byName" class="shelf">
            <ul>
              <li *ngFor="let book of shelf.books; trackBy: byId">
                <button
                  [ngClass]="book.borrower ? 'gap' : 'cover-' + look(book).cover"
                  [style.height.px]="look(book).height"
                  [style.width.px]="look(book).width"
                  [attr.aria-pressed]="selected?.id === book.id"
                  [attr.aria-label]="book.title + (book.borrower ? ', lent to ' + book.borrower.fullName : ', on the shelf')"
                  (click)="select(book)"
                >
                  <span>{{ book.borrower?.fullName ?? book.title }}</span>
                </button>
              </li>
            </ul>
            <h2>{{ shelf.name }}</h2>
          </section>
        </div>
      </section>

      <aside [class.open]="selected" aria-live="polite">
        <ng-container *ngIf="selected as book; else nothing">
          <button class="close" (click)="selected = undefined">Close</button>
          <h2>{{ book.title }}</h2>
          <p>{{ book.author }}</p>
          <p class="soft">{{ book.description || 'No description yet.' }}</p>

          <div *ngIf="book.borrower as borrower; else available" class="loan">
            <p>
              <strong>{{ borrower.fullName }}</strong> has it since {{ borrower.since | date: 'd MMMM' }}.
            </p>
            <button class="button main" (click)="takeBack(book)">Take it back</button>
          </div>
          <ng-template #available>
            <form class="loan" (ngSubmit)="lend(book)">
              <label>
                Lend it to
                <select name="member" [(ngModel)]="memberId">
                  <option [ngValue]="null" disabled>Choose a member</option>
                  <option *ngFor="let member of members" [ngValue]="member.id">{{ member.fullName }}</option>
                </select>
              </label>
              <button class="button main" [disabled]="!memberId">Lend</button>
            </form>
          </ng-template>

          <p class="actions">
            <a class="button" [routerLink]="['/books', book.id, 'edit']">Edit</a>
            <button *ngIf="!book.borrower" class="button danger" (click)="remove(book)">Delete</button>
          </p>
        </ng-container>
        <ng-template #nothing>
          <h2>Pick a book</h2>
          <p class="soft">Lend it, take it back or change it. A gap on a shelf shows who has the book.</p>
        </ng-template>
      </aside>
    </main>
  `,
})
export class ShelvesPage implements OnInit {
  books?: Book[];
  members: Member[] = [];
  shelves: Shelf[] = [];
  selected?: Book;
  memberId: number | null = null;
  groupBy: GroupBy = 'genre';
  search = '';
  failed = false;
  readonly look = spine;

  constructor(
    private library: Library,
    private notices: Notices,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.search = this.route.snapshot.queryParams['search'] ?? '';
    this.library.members().subscribe({ next: (members) => (this.members = members), error: () => {} });
    this.load();
  }

  get onShelf(): number {
    return this.books?.filter((book) => !book.borrower).length ?? 0;
  }

  update(): void {
    this.shelves = arrange(this.books ?? [], this.groupBy, this.search);
  }

  select(book: Book): void {
    this.selected = book;
    this.memberId = null;
  }

  lend(book: Book): void {
    const member = this.members.find((candidate) => candidate.id === this.memberId);
    this.library.lend(book.id, this.memberId!).subscribe(() => this.done(`${member?.fullName} has “${book.title}”.`));
  }

  takeBack(book: Book): void {
    this.library.takeBack(book.id).subscribe(() => this.done(`“${book.title}” is back on the shelf.`));
  }

  remove(book: Book): void {
    if (confirm(`Delete “${book.title}”? This cannot be undone.`)) {
      this.library.deleteBook(book.id).subscribe(() => this.done(`“${book.title}” is deleted.`));
    }
  }

  byId(_: number, book: Book): number {
    return book.id;
  }

  byName(_: number, shelf: Shelf): string {
    return shelf.name;
  }

  private done(message: string): void {
    this.notices.success(message);
    this.load();
  }

  private load(): void {
    this.library.books().subscribe({
      next: (books) => {
        this.books = books;
        this.selected = books.find((book) => book.id === this.selected?.id);
        this.memberId = null;
        this.update();
      },
      error: () => (this.failed = true),
    });
  }
}
