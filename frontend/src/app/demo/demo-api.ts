import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';

import { Book, BookForm, Member } from '../core/models';
import { daysAgo, DEMO_BOOKS, DEMO_MEMBERS } from './demo-data';

let books = [...DEMO_BOOKS];
let members = [...DEMO_MEMBERS];

/** Answers like the backend, from memory. A reload brings everything back. */
export const demoApi: HttpInterceptorFn = (request) => {
  try {
    return of(new HttpResponse({ status: 200, body: answer(request) })).pipe(delay(120));
  } catch (refusal) {
    return throwError(() => new HttpErrorResponse({ status: 409, error: { detail: (refusal as Error).message } }));
  }
};

function answer({ method, url, body }: HttpRequest<unknown>): unknown {
  const [, , resource, idText, part] = url.split('/');
  const id = Number(idText);
  switch (`${method} ${part ?? resource}`) {
    case 'GET books':
      return books;
    case 'POST books':
      books = [...books, { ...(body as BookForm), id: nextId(books), borrower: null }];
      return null;
    case 'PUT books':
      return change(id, body as BookForm);
    case 'DELETE books':
      books = books.filter((book) => book.id !== id);
      return null;
    case 'PUT loan':
      return lend(id, (body as { memberId: number }).memberId);
    case 'DELETE loan':
      return change(id, { borrower: null });
    case 'GET members':
      return members.map((member) => ({ ...member, borrowedBooks: books.filter((b) => b.borrower?.id === member.id).length }));
    case 'POST members':
      members = [...members, { ...(body as Member), id: nextId(members), borrowedBooks: 0 }];
      return null;
    case 'DELETE members':
      members = members.filter((member) => member.id !== id);
      return null;
    default:
      throw new Error('The demo cannot do this.');
  }
}

function lend(bookId: number, memberId: number): null {
  const borrower = books.find((book) => book.id === bookId)?.borrower;
  if (borrower) {
    throw new Error(`${borrower.fullName} already has this book.`);
  }
  const { id, fullName } = members.find((member) => member.id === memberId)!;
  return change(bookId, { borrower: { id, fullName, since: daysAgo(0) } });
}

function change(id: number, changes: Partial<Book>): null {
  books = books.map((book) => (book.id === id ? { ...book, ...changes } : book));
  return null;
}

function nextId(items: { id: number }[]): number {
  return Math.max(0, ...items.map((item) => item.id)) + 1;
}
