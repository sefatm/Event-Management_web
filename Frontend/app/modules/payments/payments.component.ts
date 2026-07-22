import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DashboardApiService, Payment, SystemSettings } from 'src/app/services/dashboard-api.service';

@Component({selector:'app-payments',templateUrl:'./payments.component.html',styleUrls:['./payments.component.css']})
export class PaymentsComponent implements OnInit {
  payments:Payment[]=[]; settings:SystemSettings|null=null; loading=false; errorMessage='';
  constructor(private api:DashboardApiService){}
  ngOnInit():void{this.loading=true;forkJoin({payments:this.api.getPayments(),settings:this.api.getSettings()}).subscribe({next:r=>{this.payments=r.payments;this.settings=r.settings;this.loading=false;},error:()=>{this.loading=false;this.errorMessage='Could not load finance data. Make sure the backend is running.';}})}
  get totalRevenue():number{return this.payments.filter(p=>p.status==='Success').reduce((s,p)=>s+p.amount,0)}
  get pendingAmount():number{return this.payments.filter(p=>p.status==='Pending').reduce((s,p)=>s+p.amount,0)}
  get failedAmount():number{return this.payments.filter(p=>p.status==='Failed').reduce((s,p)=>s+p.amount,0)}
  get commissionRate():number{return this.settings?.platformFeePercent||0}
  get platformCommission():number{return this.totalRevenue*this.commissionRate/100}
  get organizerPayable():number{return this.totalRevenue-this.platformCommission}
  get successCount():number{return this.payments.filter(p=>p.status==='Success').length}
  statusClass(status:string):string{const m:Record<string,string>={Success:'success',Pending:'warning text-dark',Failed:'danger'};return `badge bg-${m[status]||'secondary'}`}
  methodIcon(method:string):string{return ({bKash:'M',Nagad:'M',Rocket:'M','Visa Card':'C','Dutch-Bangla':'B'} as Record<string,string>)[method]||'C'}
}
