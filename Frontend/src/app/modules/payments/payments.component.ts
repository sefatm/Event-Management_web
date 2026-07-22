import { Component, OnInit } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { DashboardApiService, FinanceSummary, Payment, RefundRequest, SystemSettings, WithdrawalRequest } from 'src/app/services/dashboard-api.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({selector:'app-payments',templateUrl:'./payments.component.html',styleUrls:['./payments.component.css']})
export class PaymentsComponent implements OnInit {
  payments:Payment[]=[]; settings:SystemSettings|null=null; summary:FinanceSummary|null=null; refunds:RefundRequest[]=[]; withdrawals:WithdrawalRequest[]=[];
  loading=false; errorMessage=''; successMessage=''; withdrawAmount=0; withdrawMethod='Bank Transfer'; withdrawAccount='';
  constructor(private api:DashboardApiService, private auth:AuthService){}
  get isAdmin():boolean{return this.auth.currentUser?.role === 'Admin'}
  get isOrganizer():boolean{return this.auth.currentUser?.role === 'Organizer'}
  ngOnInit():void{this.loadFinance()}
  loadFinance():void{this.loading=true;forkJoin({payments:this.api.getPayments(),settings:this.isAdmin?this.api.getSettings():of(null),summary:this.api.getFinanceSummary(),refunds:this.api.getRefunds(),withdrawals:this.api.getWithdrawals()}).subscribe({next:r=>{this.payments=r.payments;this.settings=r.settings;this.summary=r.summary;this.refunds=r.refunds;this.withdrawals=r.withdrawals;this.loading=false;},error:()=>{this.loading=false;this.errorMessage='Could not load finance data. Make sure the backend is running.';}})}
  isSuccess(status:string):boolean{return ['Success','Successful'].includes(status)}
  get totalRevenue():number{return this.summary?.gross ?? this.payments.filter(p=>this.isSuccess(p.status)).reduce((s,p)=>s+p.amount,0)}
  get pendingAmount():number{return this.payments.filter(p=>p.status==='Pending').reduce((s,p)=>s+p.amount,0)}
  get failedAmount():number{return this.payments.filter(p=>p.status==='Failed').reduce((s,p)=>s+p.amount,0)}
  get refundedAmount():number{return this.summary?.refunded ?? this.payments.filter(p=>p.status==='Refunded').reduce((s,p)=>s+p.amount,0)}
  get commissionRate():number{return this.summary?.commissionRate ?? this.settings?.platformFeePercent ?? 0}
  get platformCommission():number{return this.summary?.commission ?? this.totalRevenue*this.commissionRate/100}
  get organizerPayable():number{return this.summary?.availableToWithdraw ?? this.totalRevenue-this.refundedAmount-this.platformCommission}
  get successCount():number{return this.payments.filter(p=>this.isSuccess(p.status)).length}
  statusClass(status:string):string{const m:Record<string,string>={Success:'success',Successful:'success',Pending:'warning text-dark',Failed:'danger','Refund Requested':'info text-dark',Refunded:'secondary'};return `badge bg-${m[status]||'secondary'}`}
  methodIcon(method:string):string{return ({bKash:'M',Nagad:'M',Rocket:'M','Visa Card':'C','Dutch-Bangla':'B'} as Record<string,string>)[method]||'C'}
  decideRefund(refund:RefundRequest, action:'APPROVE'|'REJECT'):void{const note=prompt(action==='APPROVE'?'Approve refund note':'Reject refund reason','')||'';this.api.updateRefund(refund.id,action,note).subscribe({next:()=>{this.successMessage='Refund updated.';this.loadFinance()},error:e=>this.errorMessage=e?.error?.message||e?.error?.error||'Refund update failed.'})}
  requestWithdrawal():void{this.api.requestWithdrawal(this.withdrawAmount,this.withdrawMethod,this.withdrawAccount).subscribe({next:()=>{this.successMessage='Withdrawal request submitted.';this.withdrawAmount=0;this.withdrawAccount='';this.loadFinance()},error:e=>this.errorMessage=e?.error?.message||e?.error?.error||'Withdrawal request failed.'})}
  updateWithdrawal(w:WithdrawalRequest,status:'Approved'|'Paid'|'Rejected'):void{const note=prompt(`Mark withdrawal as ${status}?`,'')||'';this.api.updateWithdrawal(w.id,status,note).subscribe({next:()=>{this.successMessage='Withdrawal updated.';this.loadFinance()},error:e=>this.errorMessage=e?.error?.message||e?.error?.error||'Withdrawal update failed.'})}
}
