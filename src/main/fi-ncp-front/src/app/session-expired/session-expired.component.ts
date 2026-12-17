import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { take } from 'rxjs/operators';
import { I18nService } from 'src/i18n/i18n.service';
import { ISession } from '../session/session';
import { SessionService } from '../session/session.service';

/**
 * Tells the user that the session has expired. Shown by AppComponent in place of the
 * current page. If the return URL from /ncp_entry is still cached in SessionService, the
 * user is sent back to the calling service with NCP_ERROR to start the transfer again;
 * otherwise the app is restarted.
 */
@Component({
  selector: 'app-session-expired',
  templateUrl: './session-expired.component.html',
})
export class SessionExpiredComponent implements OnInit {
  @ViewChild('form') form?: ElementRef;
  lang$ = this.i18nService.langAction$;
  i18n = this.i18nService.i18n;
  session?: ISession;

  constructor(
    private i18nService: I18nService,
    private sessionService: SessionService
  ) {}

  ngOnInit(): void {
    this.sessionService.session$.pipe(take(1)).subscribe({
      next: (session) => (this.session = session),
      error: () => (this.session = undefined),
    });
  }

  continue(): void {
    if (this.session?.returnUrl && this.form) {
      const submit = () => this.form!.nativeElement.submit();
      this.sessionService.logout().subscribe({ next: submit, error: submit });
    } else {
      // No return URL (e.g. local testing without /ncp_entry, or the page was reloaded).
      window.location.assign(document.baseURI);
    }
  }
}
