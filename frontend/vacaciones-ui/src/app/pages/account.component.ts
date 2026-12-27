import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { apiUrl } from '../services/session';

@Component({
  standalone: true,
  selector: 'app-account',
  imports: [FormsModule],
  styles: [`
    button,input,select { font:inherit; color:inherit; padding:.6rem; border:1px solid #d5d9dc; border-radius:.45rem; background:white }
    button { cursor:pointer }
    button.open { padding:.4rem 0; border:0; background:transparent; text-decoration:underline }
    dialog { color:#252321; width:min(25rem,85vw); border:none; border-radius:1rem; padding:1.6rem; font: .92rem/1.5 var(--body-font) }
    dialog::backdrop { background:#15151555 }
    h2 { margin:0; font:500 1.65rem var(--heading-font) }
    form,label { display:grid; gap:.5rem }
    form { gap:1rem }
    footer { display:flex; gap:.6rem; justify-content:flex-end }
    button[type=submit] { color:white; background:#252321 }
    code { overflow-wrap:anywhere; user-select:all }
  `],
  template: `
    <button type="button" class="open" (click)="clear(); panel.showModal()">{{ reset ? 'Forgot password?' : 'Account security' }}</button>
    <dialog #panel aria-labelledby="security-heading" (close)="clear()" (cancel)="busy && $event.preventDefault()">
      <form ngNativeValidate (ngSubmit)="submit(panel)">
        <h2 id="security-heading">{{ reset ? 'Reset password' : 'Account security' }}</h2>
        @if (code) {
          <p>Store this single-use code privately. It replaces your previous code. You won’t see it again.</p>
          <code>{{ code }}</code>
        } @else {
          @if (reset) {
            <label>Username<input name="username" autocomplete="username" required [(ngModel)]="username"></label>
            <label>Recovery code<input name="recovery" autocomplete="off" required [(ngModel)]="recoveryCode"></label>
            <small>Use the code generated in your profile. Email recovery is unavailable.</small>
          } @else {
            <label>Action<select name="mode" [(ngModel)]="mode" (change)="clear()" [disabled]="busy">
              <option value="recovery-code">Generate recovery code</option>
              <option value="password">Change password</option>
              <option value="delete">Delete account</option>
            </select></label>
            <label>Current password<input name="password" type="password" autocomplete="current-password" required [(ngModel)]="password"></label>
          }
          @if (reset || mode === 'password') {
            <label>New password<input name="replacement" type="password" required minlength="8" autocomplete="new-password" [(ngModel)]="newPassword"></label>
            <small>Use at least 8 characters. Changing your password signs out all sessions and invalidates your recovery code.</small>
          } @else if (mode === 'delete') {
            <label>This permanently deletes your account and all your trips. Type DELETE to confirm.
              <input name="confirm" required pattern="DELETE" [(ngModel)]="confirmation"></label>
          } @else {
            <small>Save a code now so you can reset your password if you forget it.</small>
          }
        }
        @if (message) { <p role="alert">{{ message }}</p> }
        <footer>
          <button type="button" [disabled]="busy" (click)="panel.close()">{{ code ? 'Done' : 'Cancel' }}</button>
          @if (!code) {
            <button type="submit" [disabled]="busy">{{ reset ? 'Reset password' : mode === 'delete' ? 'Delete account' : mode === 'password' ? 'Change password' : 'Generate code' }}</button>
          }
        </footer>
      </form>
    </dialog>
  `
})
export class AccountComponent {
  @Input() reset = false;
  mode = 'recovery-code';
  username = ''; password = ''; newPassword = ''; recoveryCode = '';
  confirmation = ''; code = ''; message = ''; busy = false;

  constructor(private http: HttpClient, private router: Router) {}

  clear() {
    this.password = this.newPassword = this.recoveryCode = this.confirmation = this.code = this.message = '';
  }

  submit(panel: HTMLDialogElement) {
    if (this.busy || this.code || (!this.reset && this.mode === 'delete' && this.confirmation !== 'DELETE')) return;
    const action = this.reset ? 'reset' : this.mode;
    this.busy = true;
    const { password, newPassword, username, recoveryCode } = this;
    this.http.post<{code?: string}>(apiUrl + '/auth/' + action,
      { password, newPassword, username: username.trim(), recoveryCode: recoveryCode.trim() }).subscribe({
      next: data => {
        this.busy = false;
        this.clear();
        if (data?.code) { this.code = data.code; return; }
        panel.close();
        if (action === 'delete') localStorage.removeItem('vacaciones.rememberedUsername');
        if (this.reset) window.alert('Password reset. Sign in with your new password.');
        else void this.router.navigateByUrl('/login', {replaceUrl:true});
      },
      error: err => {
        this.busy = false;
        this.message = err.error?.message || 'Unable to complete this request. Please try again.';
      }
    });
  }
}
