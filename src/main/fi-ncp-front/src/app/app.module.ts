import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CoursesComponent } from './courses/courses.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { PreviewComponent } from './preview/preview.component';
import { LearnerComponent } from './preview/learner/learner.component';
import { IdentifiersComponent } from './preview/identifiers/identifiers.component';
import { IssuerComponent } from './preview/issuer/issuer.component';
import { LosComponent } from './preview/los/los.component';
import { LoiComponent } from './preview/loi/loi.component';
import { LoadingComponent } from './loading/loading.component';
import { SessionExpiredComponent } from './session-expired/session-expired.component';
import { SessionExpiredInterceptor } from './session-expired/session-expired.interceptor';
import { NotifierModule } from 'angular-notifier';
import { ErrorModule } from "./error/error.module";
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import {ResultOfRecognitionComponent} from "./preview/ror/result-of-recognition.component";
import {RecognitionResultComponent} from "./preview/ror/recognition-result.component";

@NgModule({
  declarations: [
    AppComponent,
    CoursesComponent,
    HeaderComponent,
    FooterComponent,
    PreviewComponent,
    LearnerComponent,
    IdentifiersComponent,
    IssuerComponent,
    LosComponent,
    LoiComponent,
    ResultOfRecognitionComponent,
    RecognitionResultComponent,
    LoadingComponent,
    SessionExpiredComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    NoopAnimationsModule,
    FormsModule,
    NotifierModule,
    ErrorModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot({
      disableTimeOut: true
    })
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: SessionExpiredInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
