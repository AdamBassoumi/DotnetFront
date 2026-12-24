import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Library } from '../core/library.service';
import { Member } from '../core/models';
import { Notices } from '../core/notices.service';

@Component({
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, RouterLink],
  template: `
    <main class="mx-auto max-w-[38rem] px-5 pb-16 pt-9">
      <h1 class="mb-6">Members</h1>
      <form class="flex items-end gap-3" (ngSubmit)="add()">
        <label class="flex-1">Full name <input class="field" name="fullName" maxlength="120" required [(ngModel)]="fullName" /></label>
        <button class="btn btn-main" [disabled]="!fullName.trim()">Add</button>
      </form>
      <p *ngIf="failed" class="empty"><strong>The library is not answering</strong>Check that the backend is running.</p>
      <p *ngIf="members && !members.length" class="empty"><strong>No members yet</strong>Add one to lend a book.</p>
      <ul class="mt-7">
        <li class="flex min-h-16 items-center justify-between gap-4 border-t border-line" *ngFor="let member of members">
          <strong>{{ member.fullName }}</strong>
          <a *ngIf="member.borrowedBooks; else free" routerLink="/" [queryParams]="{ search: member.fullName }">
            {{ member.borrowedBooks }} {{ member.borrowedBooks === 1 ? 'book' : 'books' }}
          </a>
          <ng-template #free>
            <button class="btn btn-danger" [attr.aria-label]="'Delete ' + member.fullName" (click)="remove(member)">Delete</button>
          </ng-template>
        </li>
      </ul>
    </main>
  `,
})
export class MembersPage implements OnInit {
  members?: Member[];
  fullName = '';
  failed = false;

  constructor(
    private library: Library,
    private notices: Notices,
  ) {}

  ngOnInit(): void {
    this.library.members().subscribe({
      next: (members) => (this.members = members),
      error: () => (this.failed = true),
    });
  }

  add(): void {
    this.library.addMember(this.fullName).subscribe(() => {
      this.notices.success(`${this.fullName.trim()} can now borrow books.`);
      this.fullName = '';
      this.ngOnInit();
    });
  }

  remove(member: Member): void {
    if (confirm(`Delete ${member.fullName}? This cannot be undone.`)) {
      this.library.deleteMember(member.id).subscribe(() => {
        this.notices.success(`${member.fullName} is deleted.`);
        this.ngOnInit();
      });
    }
  }
}
