import {Component} from '@angular/core';
import {SessionExpiredService} from './session-expired/session-expired.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'fi-ncp-front';
  sessionExpired$ = this.sessionExpiredService.expired$;

  constructor(private sessionExpiredService: SessionExpiredService) {
  }
}
