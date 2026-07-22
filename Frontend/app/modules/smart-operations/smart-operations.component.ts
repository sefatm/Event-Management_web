import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SmartRecord, SmartRecordService } from '../../services/smart-record.service';

interface ModuleMeta { title: string; subtitle: string; icon: string; categories: string[]; }

@Component({ selector: 'app-smart-operations', templateUrl: './smart-operations.component.html', styleUrls: ['./smart-operations.component.css'] })
export class SmartOperationsComponent implements OnInit {
  module = 'venues'; search = ''; loading = false; showForm = false; editingId?: number; records: SmartRecord[] = [];
  statuses = ['Pending','Under Review','Approved','Active','Available','Assigned','Confirmed','On Sale','Completed','Rejected','Cancelled'];
  meta: Record<string, ModuleMeta> = {
    venues:{title:'Venue Management',subtitle:'Venue profiles, facilities, packages, availability and booking readiness.',icon:'🏛️',categories:['Convention Center','Community Center','Hotel','Resort','Restaurant','Outdoor','Auditorium']},
    tickets:{title:'Ticketing & QR Access',subtitle:'Ticket categories, capacity, pricing, sales windows and gate rules.',icon:'🎟️',categories:['General','VIP','VVIP','Early Bird','Student','Group','Invitation','Staff','Media']},
    guests:{title:'Guest & Invitation',subtitle:'RSVP, guest groups, table or zone allocation and special requirements.',icon:'💌',categories:['VIP Guest','Family','Corporate','Speaker','Media','Sponsor','General Guest']},
    staff:{title:'Staff & Task Operations',subtitle:'Assign event teams, responsibilities, shifts, deadlines and attendance.',icon:'👥',categories:['Event Manager','Gate Team','Stage Team','Volunteer','Security','Finance','Protocol','Medical']},
    schedules:{title:'Program Schedule',subtitle:'Build the event rundown with ownership, timing and live status.',icon:'🗓️',categories:['Opening','Speech','Performance','Session','Break','Meal','Closing']},
    budgets:{title:'Budget & Expenses',subtitle:'Estimated, approved and actual costs with payment and approval status.',icon:'💰',categories:['Venue','Catering','Decoration','Sound','Lighting','Artist','Security','Marketing','Transport','Emergency']},
    sponsors:{title:'Sponsor Management',subtitle:'Sponsor packages, contracts, benefits, payment and branding delivery.',icon:'🤝',categories:['Title Sponsor','Platinum','Gold','Silver','Media Partner','Technology Partner']},
    marketing:{title:'Marketing & Promotion',subtitle:'Campaigns, coupons, referrals, channels and promotional schedules.',icon:'📣',categories:['Coupon','SMS','Email','Social Media','Referral','Early Bird','Flash Sale']},
    safety:{title:'Safety & Incident Management',subtitle:'Emergency plans, compliance checklists, capacity and incident reporting.',icon:'🛡️',categories:['Fire Safety','Crowd Control','Medical','Security','Emergency Plan','Incident']},
    catering:{title:'Catering & Meal Control',subtitle:'Menus, meal types, quantities, distribution and food service tracking.',icon:'🍽️',categories:['Buffet','Meal Box','VIP Menu','Vegetarian','Child Meal','Refreshment']},
    transport:{title:'Transport & Parking',subtitle:'Routes, vehicles, drivers, pickup points and digital parking passes.',icon:'🚌',categories:['Bus Route','Car','Microbus','VIP Transport','Parking Zone','Shuttle']},
    certificates:{title:'Certificate Management',subtitle:'Participation, speaker, volunteer and winner certificate workflow.',icon:'🏅',categories:['Participant','Speaker','Volunteer','Organizer','Winner','Sponsor']},
    complaints:{title:'Help Desk & Complaints',subtitle:'Track ticket, payment, entry, vendor, safety and technical issues.',icon:'🎧',categories:['Ticket Issue','Payment Issue','Refund','Entry Problem','Vendor Issue','Safety','Technical']},
    lostfound:{title:'Lost & Found',subtitle:'Register found items, claimant verification and return status.',icon:'🔎',categories:['Document','Mobile','Bag','Wallet','Jewellery','Clothing','Other']},
    qrcheckin:{title:'QR Check-in Monitor',subtitle:'Gate allocation, scan batches, duplicate alerts and occupancy tracking.',icon:'📱',categories:['Main Gate','VIP Gate','Staff Gate','Media Gate','Meal Counter','Parking Gate']}
  };
  form: SmartRecord = this.emptyForm();

  constructor(private route: ActivatedRoute, private api: SmartRecordService) {}
  ngOnInit(): void { this.route.paramMap.subscribe(p => { this.module = p.get('module') || 'venues'; this.reset(); this.load(); }); }
  get current(): ModuleMeta { return this.meta[this.module] || this.meta['venues']; }
  emptyForm(): SmartRecord { return { module:this.module, title:'', category:'', owner:'', contact:'', eventName:'', startDate:'', endDate:'', amount:null, capacity:null, status:'Pending', location:'', details:'' }; }
  reset(): void { this.form = this.emptyForm(); this.editingId = undefined; this.showForm = false; }
  load(): void { this.loading = true; this.api.list(this.module,this.search).subscribe({next:r=>{this.records=r;this.loading=false;},error:()=>this.loading=false}); }
  openCreate(): void { this.form=this.emptyForm(); this.editingId=undefined; this.showForm=true; }
  edit(r: SmartRecord): void { this.form={...r,module:this.module}; this.editingId=r.id; this.showForm=true; window.scrollTo({top:0,behavior:'smooth'}); }
  save(): void { if(!this.form.title.trim()) return; const req=this.editingId?this.api.update(this.editingId,this.form):this.api.create(this.form); req.subscribe(()=>{this.reset();this.load();}); }
  changeStatus(r: SmartRecord, status: string): void { if(r.id) this.api.updateStatus(r.id,status).subscribe(()=>this.load()); }
  remove(r: SmartRecord): void { if(r.id && confirm('Delete this record?')) this.api.delete(r.id).subscribe(()=>this.load()); }
}
