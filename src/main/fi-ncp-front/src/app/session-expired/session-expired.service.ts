import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/** Response body of a 401 from the backend when the session has expired. */
export const SESSION_EXPIRED = 'SESSION_EXPIRED';

export function isSessionExpired(err: any): boolean {
  return err?.status === 401 && err?.error === SESSION_EXPIRED;
}

/** App-wide state: has the backend reported that the session has expired. */
@Injectable({
  providedIn: 'root',
})
export class SessionExpiredService {
  private expired = new BehaviorSubject<boolean>(false);
  expired$ = this.expired.asObservable();

  markExpired(): void {
    this.expired.next(true);
  }
}
