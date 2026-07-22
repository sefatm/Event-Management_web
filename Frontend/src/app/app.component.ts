import { Component, OnInit } from '@angular/core';
import { AutoTranslateService } from './services/auto-translate.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  constructor(private autoTranslate: AutoTranslateService) {}

  ngOnInit(): void { this.autoTranslate.init(); }

  title = 'event-dashboard';
}
