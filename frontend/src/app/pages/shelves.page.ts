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
    <main class="min-h-[calc(100vh-4.5rem)] desk:grid desk:grid-cols-[minmax(0,1fr)_21rem]">
      <section class="px-5 pb-12 pt-6 desk:px-8 desk:pt-7">
        <div class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 class="flex-[1_1_18rem]">{{ books ? onShelf + ' of ' + books.length + ' books on the shelf' : 'Shelves' }}</h1>
          <input
            type="search"
            class="field mt-0 w-60 max-desk:flex-[1_1_10rem]"
            aria-label="Search by title, author or member"
            placeholder="Title, author or member"
            [(ngModel)]="search"
            (ngModelChange)="update()"
          />
          <fieldset class="flex rounded-md border-1.5 border-control p-0.5" aria-label="Group the shelves by">
            <label class="relative flex min-h-[2.4rem] cursor-pointer items-center rounded px-[0.85rem] has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-ink">
              <input class="absolute opacity-0" type="radio" name="group" value="genre" [(ngModel)]="groupBy" (ngModelChange)="update()" />Genre
            </label>
            <label class="relative flex min-h-[2.4rem] cursor-pointer items-center rounded px-[0.85rem] has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-ink">
              <input class="absolute opacity-0" type="radio" name="group" value="author" [(ngModel)]="groupBy" (ngModelChange)="update()" />Author
            </label>
          </fieldset>
        </div>

        <p *ngIf="failed" class="empty"><strong>The library is not answering</strong>Check that the backend is running.</p>
        <p *ngIf="books && !shelves.length" class="empty">
          <strong>{{ search ? 'No book matches' : 'The shelves are empty' }}</strong>
          <a *ngIf="!search" routerLink="/books/new">Add the first book</a>
          <span *ngIf="search">Try another title, author or member.</span>
        </p>

        <div class="flex flex-wrap gap-x-10">
          <section
            *ngFor="let shelf of shelves; trackBy: byName"
            class="max-w-full pt-8"
            [ngClass]="groupBy === 'author' ? 'min-w-44 flex-initial' : 'flex-[1_1_100%] desk:flex-[1_1_22rem]'"
          >
            <ul class="flex flex-wrap gap-y-6 bg-planks px-3">
              <li class="flex h-[260px] items-end pb-2.5" *ngFor="let book of shelf.books; trackBy: byId">
                <button
                  class="grid place-items-center overflow-hidden rounded-t-[3px] py-[0.6rem] text-[1rem] leading-[1.05] transition-transform duration-[180ms] ease-out"
                  [ngClass]="book.borrower ? gap : spineStyle + covers[look(book).cover]"
                  [style.height.px]="look(book).height"
                  [style.width.px]="look(book).width"
                  [attr.aria-pressed]="selected?.id === book.id"
                  [attr.aria-label]="book.title + (book.borrower ? ', lent to ' + book.borrower.fullName : ', on the shelf')"
                  (click)="select(book)"
                >
                  <span class="max-h-full rotate-180 overflow-hidden [writing-mode:vertical-rl]">{{ book.borrower?.fullName ?? book.title }}</span>
                </button>
              </li>
            </ul>
            <h2 class="px-3 pt-2 text-[1.0625rem]">{{ shelf.name }}</h2>
          </section>
        </div>
      </section>

      <!-- On a phone, the chosen book slides over the shelves from the bottom. -->
      <aside
        aria-live="polite"
        class="fixed inset-x-0 bottom-0 z-10 max-h-[75vh] content-start gap-3 overflow-y-auto border-t-[6px] border-ink bg-coral-pale px-5 pb-6 pt-5 [overflow-wrap:anywhere] desk:sticky desk:inset-x-auto desk:bottom-auto desk:top-0 desk:z-auto desk:grid desk:max-h-screen desk:border-t-0 desk:px-8 desk:py-7"
        [ngClass]="selected ? 'grid' : 'hidden'"
      >
        <ng-container *ngIf="selected as book; else nothing">
          <button class="-mb-11 min-h-10 justify-self-end px-1.5 underline desk:hidden" (click)="selected = undefined">Close</button>
          <h2 class="pr-16 text-[1.6rem] tracking-[-0.02em] desk:pr-0">{{ book.title }}</h2>
          <p>{{ book.author }}</p>
          <p class="text-soft">{{ book.description || 'No description yet.' }}</p>

          <div *ngIf="book.borrower as borrower; else available" class="my-3 grid gap-3 border-y border-coral-line py-4">
            <p>
              <strong>{{ borrower.fullName }}</strong> has it since {{ borrower.since | date: 'd MMMM' }}.
            </p>
            <button class="btn btn-main" (click)="takeBack(book)">Take it back</button>
          </div>
          <ng-template #available>
            <form class="my-3 grid gap-3 border-y border-coral-line py-4" (ngSubmit)="lend(book)">
              <label>
                Lend it to
                <select class="field" name="member" [(ngModel)]="memberId">
                  <option [ngValue]="null" disabled>Choose a member</option>
                  <option *ngFor="let member of members" [ngValue]="member.id">{{ member.fullName }}</option>
                </select>
              </label>
              <button class="btn btn-main" [disabled]="!memberId">Lend</button>
            </form>
          </ng-template>

          <p class="flex gap-[0.6rem]">
            <a class="btn hover:bg-coral-light" [routerLink]="['/books', book.id, 'edit']">Edit</a>
            <button *ngIf="!book.borrower" class="btn btn-danger hover:bg-coral-light" (click)="remove(book)">Delete</button>
          </p>
        </ng-container>
        <ng-template #nothing>
          <h2 class="pr-16 text-[1.6rem] tracking-[-0.02em] desk:pr-0">Pick a book</h2>
          <p class="text-soft">Lend it, take it back or change it. A gap on a shelf shows who has the book.</p>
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

  // How a book looks on the shelf, and the gap that a lent one leaves.
  readonly spineStyle = 'shadow-spine font-semibold hover:-translate-y-2 aria-pressed:-translate-y-[18px] ';
  readonly covers = [
    'bg-coral text-ink',
    'bg-cover-plum text-white',
    'bg-cover-teal text-white',
    'bg-cover-gold text-ink',
    'bg-cover-navy text-white',
    'bg-cover-sand text-ink',
    'bg-cover-green text-white',
  ];
  readonly gap =
    'border-2 border-b-0 border-dashed border-control font-medium text-soft hover:border-ink hover:bg-coral-pale hover:text-ink aria-pressed:border-ink aria-pressed:bg-coral-pale aria-pressed:text-ink';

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
