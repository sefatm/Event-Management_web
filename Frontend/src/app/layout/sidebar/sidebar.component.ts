import { Component, Input, Output, EventEmitter } from '@angular/core';
import { UserService } from '../../services/user.service';
import { AuthService, AuthUser } from '../../services/auth.service';
import { LanguageService } from '../../services/language.service';

@Component({ selector: 'app-sidebar', templateUrl: './sidebar.component.html', styleUrls: ['./sidebar.component.css'] })
export class SidebarComponent {
  @Input() isOpen = true;
  @Output() closed = new EventEmitter<void>();
  userCount = 0;
  constructor(private userService: UserService, private auth: AuthService, public language: LanguageService) {
    if (this.isAdmin) {
      this.userService.getAll().subscribe({ next: users => this.userCount = users.length, error: () => this.userCount = 0 });
    }
  }
  t(en:string,bn:string):string { return this.language.text(en,bn); }
  get user(): AuthUser | null { return this.auth.currentUser; }
  get isAdmin(): boolean { return this.user?.role === 'Admin'; }
  get isOrganizer(): boolean { return this.user?.role === 'Organizer'; }
  get isAttendee(): boolean { return this.user?.role === 'Attendee'; }
  get canManage(): boolean { return this.isAdmin || this.isOrganizer; }
  get roleLabel():string { const role=this.user?.role || 'Attendee'; const map:Record<string,string>={Admin:'অ্যাডমিন',Organizer:'আয়োজক',Attendee:'অংশগ্রহণকারী'}; return this.language.isBangla ? (map[role] || role) : role; }
  get initials(): string { const name = this.user?.name || 'User'; return name.split(' ').map(part => part.charAt(0)).join('').slice(0, 2).toUpperCase(); }
  get photoUrl():string { const p=this.user?.profileImage; if(!p) return ''; return p.startsWith('http') ? p : `http://localhost:8080${p}`; }
  close(): void { if (window.innerWidth < 769) this.closed.emit(); }
}
