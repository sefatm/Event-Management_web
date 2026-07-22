import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';
import { AuthService, AuthUser } from 'src/app/services/auth.service';
import { User, UserService } from 'src/app/services/user.service';

@Component({ selector: 'app-profile', templateUrl: './profile.component.html', styleUrls: ['./profile.component.css'] })
export class ProfileComponent implements OnInit {
  user: AuthUser | null = null;
  form = { name: '', email: '', phone: '', role: 'Attendee' as User['role'], status: 'Active' as User['status'] };
  saving = false; uploading = false; successMessage = ''; errorMessage = ''; preview = '';
  constructor(private auth: AuthService, private userService: UserService) {}
  ngOnInit(): void { this.user = this.auth.currentUser; if (!this.user) return; this.preview = this.photoUrl(this.user.profileImage); this.form = { name:this.user.name,email:this.user.email,phone:this.user.phone,role:this.user.role as User['role'],status:this.user.status as User['status'] }; }
  photoUrl(value?: string): string { if (!value) return ''; return value.startsWith('http') ? value : `${environment.apiUrl.replace('/api','')}${value}`; }
  selectPhoto(event: Event): void { const input=event.target as HTMLInputElement; const file=input.files?.[0]; if(!file||!this.user)return; if(file.size>3*1024*1024){this.errorMessage='Photo must be 3 MB or smaller.';return;} this.uploading=true; this.userService.uploadPhoto(this.user.id,file).subscribe({next:r=>{this.uploading=false; const next={...this.user!,profileImage:r.profileImage}; this.user=next; this.auth.updateStoredUser(next); this.preview=this.photoUrl(r.profileImage); this.successMessage='Profile photo updated.';},error:e=>{this.uploading=false;this.errorMessage=e?.error?.message||'Photo upload failed.';}}); }
  save(): void { if(!this.user)return; if(!this.form.name.trim()||!this.form.email.trim()||!this.form.phone.trim()){this.errorMessage='Please fill name, email and phone.';return;} this.saving=true;this.errorMessage='';this.successMessage=''; this.userService.update(this.user.id,{name:this.form.name.trim(),email:this.form.email.trim(),phone:this.form.phone.trim(),role:this.form.role,status:this.form.status}).subscribe({next:updated=>{this.saving=false;const nextUser:AuthUser={...updated,profileImage:this.user?.profileImage};this.auth.updateStoredUser(nextUser);this.user=nextUser;this.successMessage='Profile updated successfully.';},error:err=>{this.saving=false;this.errorMessage=err?.status===409?'This email is already used by another user.':'Profile update failed.';}}); }
}
