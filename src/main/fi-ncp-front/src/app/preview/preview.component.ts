import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { I18nService } from 'src/i18n/i18n.service';
import { CoursesService } from '../courses/courses.service';
import { SessionService } from '../session/session.service';
import { ISession } from '../session/session';
import { take } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { NotifierService } from 'angular-notifier';
import Utils from "../utils";

@Component({
  selector: 'app-preview',
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.css'],
})
export class PreviewComponent implements OnInit {
  @ViewChild('form') form!: ElementRef;
  @ViewChild('expiredForm') expiredForm!: ElementRef;
  sessionExpired = false;
  expiredSession?: ISession;
  collapse = {
    elmo: true,
    generated: false,
    report: false,
  };
  loading = true;
  courses: any = [];
  coursesCount = 0;
  modulesCount = 0;
  degreesCount = 0;
  credits = 0;
  ssn = '';
  oid = '';
  lang$ = this.i18nService.langAction$;
  i18n = this.i18nService.i18n;
  payload: any
  returnUrl = '';
  consentGiven = false;
  private currentLang: string = "";
  elmo: any;

  constructor(
    private coursesService: CoursesService,
    private i18nService: I18nService,
    private sessionService: SessionService,
    private http: HttpClient,
    private readonly notifier: NotifierService
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.coursesService.getPreview().subscribe({
      next: (data) => this.showPreview(data),
      error: (err) => {
        if (err.status === 401 && err.error === 'SESSION_EXPIRED') {
          this.handleSessionExpired();
        } else {
          throw err; // Let the global error handler log it, as before.
        }
      },
    });

    this.lang$.subscribe((newLang) => this.currentLang = newLang);
  }

  /**
   * The backend session has expired, so the preview can't be generated. The session info
   * fetched when the app was loaded is still cached in SessionService, so the user can be
   * sent back to the calling service with NCP_ERROR to start the transfer again.
   */
  private handleSessionExpired(): void {
    this.sessionService.session$.pipe(take(1)).subscribe({
      next: (session) => {
        this.expiredSession = session;
        this.sessionExpired = true;
        this.loading = false;
      },
      error: () => {
        this.sessionExpired = true;
        this.loading = false;
      },
    });
  }

  returnAfterSessionExpired(): void {
    if (this.expiredSession?.returnUrl) {
      this.sessionService.logout().subscribe({
        next: () => this.expiredForm.nativeElement.submit(),
        error: () => this.expiredForm.nativeElement.submit(),
      });
    } else {
      // No return URL (e.g. local testing without /ncp_entry): restart the app.
      window.location.assign(document.baseURI);
    }
  }

  private showPreview(data: any): void {
    switch (data.elmoXml.learner.gender) {
      case 1:
        data.elmoXml.learner.gender = 'male';
        break;
      case 2:
        data.elmoXml.learner.gender = 'female';
        break;
      case 0:
        data.elmoXml.learner.gender = 'not known';
        break;
      case 9:
        data.elmoXml.learner.gender = 'not applicable';
        break;

      default:
        data.elmoXml.learner.gender = 'not known';
        break;
    }
    this.elmo = data.elmoXml;
    this.returnUrl = data.returnUrl;
    this.payload = {
      sessionId: data.sessionId,
      returnMessage: data.returnMessage,
      returnCode: data.returnCode,
      elmo: data.elmo,
    };
    this.loading = false;
    this.courses = this.coursesService.courses;
    this.coursesCount = this.coursesService.count;
    this.modulesCount = this.coursesService.courses.filter(
      (c) => c["isModule"]
    ).length;
    this.degreesCount = this.coursesService.courses.filter(
      (c) => c["isDegree"]
    ).length;
    this.credits = this.coursesService.credits;
    this.ssn = data.elmoXml.learner.identifier.filter(
      (id: any) => id.type === 'nationalIdentifier'
    )[0]?.value;
    this.oid = data.elmoXml.learner.identifier.filter(
      (id: any) => id.type === 'nationalLearnerId'
    )[0]?.value;
  }

  sendReport(): void {
    this.sessionService.logout().subscribe((_) => {
      this.form.nativeElement.submit();
    });
  }

  protected readonly Utils = Utils;
}
