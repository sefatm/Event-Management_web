import { Component } from '@angular/core';
import { LanguageService } from '../../services/language.service';
@Component({ selector: 'app-footer', templateUrl: './footer.component.html', styleUrls: ['./footer.component.css'] })
export class FooterComponent {
  year = new Date().getFullYear();
  constructor(public language: LanguageService) {}
  t(en:string,bn:string):string { return this.language.text(en,bn); }
}
