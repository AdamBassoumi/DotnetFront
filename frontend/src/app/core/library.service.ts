import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Book, BookForm, Member } from './models';

/** Every call to the backend. */
@Injectable({ providedIn: 'root' })
export class Library {
  constructor(private http: HttpClient) {}

  books(): Observable<Book[]> {
    return this.http.get<Book[]>('/api/books');
  }

  /** Adds a book, or changes the one with this id. */
  saveBook(id: number | null, form: BookForm): Observable<unknown> {
    return id ? this.http.put(`/api/books/${id}`, form) : this.http.post('/api/books', form);
  }

  deleteBook(id: number): Observable<unknown> {
    return this.http.delete(`/api/books/${id}`);
  }

  lend(bookId: number, memberId: number): Observable<unknown> {
    return this.http.put(`/api/books/${bookId}/loan`, { memberId });
  }

  takeBack(bookId: number): Observable<unknown> {
    return this.http.delete(`/api/books/${bookId}/loan`);
  }

  members(): Observable<Member[]> {
    return this.http.get<Member[]>('/api/members');
  }

  addMember(fullName: string): Observable<unknown> {
    return this.http.post('/api/members', { fullName });
  }

  deleteMember(id: number): Observable<unknown> {
    return this.http.delete(`/api/members/${id}`);
  }
}
