import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AppLanguage = 'en' | 'bn';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly key = 'event_language';
  private readonly subject = new BehaviorSubject<AppLanguage>((localStorage.getItem(this.key) as AppLanguage) || 'en');
  readonly language$ = this.subject.asObservable();

  get current(): AppLanguage { return this.subject.value; }
  get isBangla(): boolean { return this.current === 'bn'; }

  setLanguage(language: AppLanguage): void {
    localStorage.setItem(this.key, language);
    this.subject.next(language);
  }

  toggle(): void { this.setLanguage(this.current === 'en' ? 'bn' : 'en'); }

  text(en: string, bn: string): string { return this.isBangla ? bn : en; }
}
