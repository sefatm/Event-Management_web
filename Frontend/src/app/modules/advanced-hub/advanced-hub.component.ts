import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
@Component({selector:'app-advanced-hub',templateUrl:'./advanced-hub.component.html',styleUrls:['./advanced-hub.component.css']})
export class AdvancedHubComponent implements OnInit{
 tab='tickets'; api=environment.apiUrl; loading=false; message=''; data:any[]=[]; summary:any={}; qrToken=''; gateName='Main Gate'; plan:any={}; eventType='Conference'; guests=300;
 constructor(private http:HttpClient,public auth:AuthService){}
 ngOnInit(){this.load();}
 setTab(t:string){this.tab=t;this.message='';this.load();}
 load(){if(this.tab==='tickets')this.http.get<any[]>(`${this.api}/tickets/my`).subscribe(x=>this.data=x);else if(this.tab==='refunds')this.http.get<any[]>(`${this.api}/refunds/my`).subscribe(x=>this.data=x);else if(this.tab==='reports')this.http.get(`${this.api}/reports/summary`).subscribe(x=>this.summary=x);else if(this.tab==='audit')this.http.get<any[]>(`${this.api}/audit`).subscribe({next:x=>this.data=x,error:e=>this.message=e.status===403?'Admin access required.':'Could not load audit logs.'});}
 scan(){this.loading=true;this.http.post(`${this.api}/checkin/scan`,{qrToken:this.qrToken,gateName:this.gateName}).subscribe({next:(x:any)=>{this.message=`${x.status}: Ticket accepted`;this.loading=false},error:e=>{this.message=e.error?.message||'Invalid or duplicate ticket';this.loading=false}})}
 makePlan(){this.http.post(`${this.api}/ai/plan`,{eventType:this.eventType,guests:this.guests}).subscribe(x=>this.plan=x)}
 toggleTheme(){document.body.classList.toggle('dark-mode')}
}
