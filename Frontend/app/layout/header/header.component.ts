import { Component, HostListener, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService, AuthUser } from 'src/app/services/auth.service';
import { AppNotification, NotificationService, NotificationSummary } from 'src/app/services/notification.service';
import { LanguageService } from 'src/app/services/language.service';

@Component({ selector: 'app-header', templateUrl: './header.component.html', styleUrls: ['./header.component.css'] })
export class HeaderComponent implements OnInit {
  @Output() sidebarToggle = new EventEmitter<void>();
  today = new Date(); currentPageKey = 'dashboard'; profileOpen = false; notificationsOpen = false;
  notifications: AppNotification[] = [];
  summary: NotificationSummary = { unread: 0, failed: 0, mailConfigured: false, mailEnabled: true };
  private pageMap: Record<string,[string,string]> = {
    dashboard:['Dashboard','ড্যাশবোর্ড'], users:['Users','ব্যবহারকারী'], vendors:['Vendors','ভেন্ডর'], events:['Events','ইভেন্ট'],
    bookings:['Bookings','বুকিং'], payments:['Finance & Commission','অর্থ ও কমিশন'], reviews:['Reviews','রিভিউ'],
    settings:['System Settings','সিস্টেম সেটিংস'], profile:['Profile','প্রোফাইল'], advanced:['Advanced Hub','অ্যাডভান্সড হাব']
  };

  constructor(private router: Router, private auth: AuthService, private notificationApi: NotificationService, public language: LanguageService) {}
  ngOnInit(): void {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e:any) => {
      this.currentPageKey = e.urlAfterRedirects.split('/').pop() || 'dashboard';
      this.profileOpen = false; this.notificationsOpen = false;
    });
    this.currentPageKey = this.router.url.split('/').pop() || 'dashboard';
    if (this.isAdmin) this.refreshNotifications();
  }
  get currentPage(): string {
    const pair = this.pageMap[this.currentPageKey];
    if (pair) return this.language.isBangla ? pair[1] : pair[0];
    return this.currentPageKey.replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  }
  t(en:string,bn:string):string { return this.language.text(en,bn); }
  toggleLanguage():void { this.language.toggle(); }
  toggleSidebar():void { this.sidebarToggle.emit(); }
  get user():AuthUser|null { return this.auth.currentUser; }
  get isAdmin():boolean { return this.user?.role === 'Admin'; }
  get roleLabel():string {
    const role=this.user?.role || 'Attendee';
    const map:Record<string,string>={Admin:'অ্যাডমিন',Organizer:'আয়োজক',Attendee:'অংশগ্রহণকারী'};
    return this.language.isBangla ? (map[role] || role) : role;
  }
  get initials():string { return (this.user?.name || 'User').split(' ').map(p=>p.charAt(0)).join('').slice(0,2).toUpperCase(); }
  get photoUrl():string { const p=this.user?.profileImage; if(!p) return ''; return p.startsWith('http') ? p : `http://localhost:8080${p}`; }
  toggleProfile(event:Event):void { event.stopPropagation(); this.profileOpen=!this.profileOpen; this.notificationsOpen=false; }
  toggleNotifications(event:Event):void { event.stopPropagation(); this.notificationsOpen=!this.notificationsOpen; this.profileOpen=false; if(this.notificationsOpen) this.refreshNotifications(); }
  refreshNotifications():void { this.notificationApi.summary().subscribe({next:s=>this.summary=s}); this.notificationApi.recent().subscribe({next:n=>this.notifications=n}); }
  markAllRead():void { this.notificationApi.markAllRead().subscribe(()=>this.refreshNotifications()); }
  @HostListener('document:click') closeMenus():void { this.profileOpen=false; this.notificationsOpen=false; }
  logout():void { this.auth.logout(); }
}
