import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { EMPTY, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { isSessionExpired, SessionExpiredService } from './session-expired.service';

/**
 * Handles 401 SESSION_EXPIRED from any backend call in one place: AppComponent then shows
 * the session expired notice instead of the current page. The error is swallowed (the
 * request completes without a value) so that the pages' own error handling doesn't also
 * react to it.
 */
@Injectable()
export class SessionExpiredInterceptor implements HttpInterceptor {
  constructor(private sessionExpiredService: SessionExpiredService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((err) => {
        if (isSessionExpired(err)) {
          this.sessionExpiredService.markExpired();
          return EMPTY;
        }
        return throwError(() => err);
      })
    );
  }
}
