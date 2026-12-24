import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, EMPTY, throwError } from 'rxjs';

import { Notices } from './notices.service';

/** A refused action shows its reason and stops there. A page that cannot load handles it itself. */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const notices = inject(Notices);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (request.method === 'GET') {
        return throwError(() => error);
      }
      notices.error(reason(error));
      return EMPTY;
    }),
  );
};

/** The backend sends its own reason in "detail", and one list per wrong field in "errors". */
function reason(error: HttpErrorResponse): string {
  const fields = Object.values(error.error?.errors ?? {}) as string[][];
  return fields[0]?.[0] ?? error.error?.detail ?? 'The library is not answering. Try again in a moment.';
}
