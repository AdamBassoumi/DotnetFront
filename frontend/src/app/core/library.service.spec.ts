import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { demoApi } from '../demo/demo-api';
import { errorInterceptor } from './error.interceptor';
import { Library } from './library.service';
import { Notices } from './notices.service';

describe('Library', () => {
  const setUp = (...interceptors: Parameters<typeof withInterceptors>[0]) =>
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors(interceptors)), provideHttpClientTesting()],
    });

  afterEach(() => TestBed.inject(Notices).close());

  it('shows the reason of a refusal, and does not go on as if it had worked', () => {
    setUp(errorInterceptor);
    const next = jasmine.createSpy();
    TestBed.inject(Library).lend(3, 1).subscribe(next);
    const call = TestBed.inject(HttpTestingController).expectOne({ method: 'PUT', url: '/api/books/3/loan' });
    expect(call.request.body).toEqual({ memberId: 1 });
    call.flush({ detail: 'Ana already has this book.' }, { status: 409, statusText: 'Conflict' });

    expect(next).not.toHaveBeenCalled();
    expect(TestBed.inject(Notices).current?.text).toBe('Ana already has this book.');
  });

  it('shows the message of the first wrong field', () => {
    setUp(errorInterceptor);
    TestBed.inject(HttpClient).post('/api/members', {}).subscribe();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/members')
      .flush({ errors: { FullName: ['Enter the full name.'] } }, { status: 400, statusText: 'Bad request' });
    expect(TestBed.inject(Notices).current?.text).toBe('Enter the full name.');
  });

  it('lends and takes back a book in the demo', async () => {
    setUp(errorInterceptor, demoApi);
    const library = TestBed.inject(Library);
    const borrower = async () => (await firstValueFrom(library.books())).find((book) => book.id === 1)?.borrower;

    await firstValueFrom(library.lend(1, 2));
    expect((await borrower())?.fullName).toBe('Jonas Weber');
    library.lend(1, 3).subscribe();
    expect(TestBed.inject(Notices).current?.text).toBe('Jonas Weber already has this book.');

    await firstValueFrom(library.takeBack(1));
    expect(await borrower()).toBeNull();
  });
});
