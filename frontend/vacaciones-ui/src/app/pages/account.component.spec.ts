import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AccountComponent } from './account.component';
import { apiUrl } from '../services/session';

describe('Account controls', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports:[AccountComponent],
    providers:[provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
  }));
  it('clears the password and hides the recovery code after closing', () => {
    const fixture = TestBed.createComponent(AccountComponent);
    fixture.detectChanges();
    const account = fixture.componentInstance;
    const panel = fixture.nativeElement.querySelector('dialog');
    account.password = 'example-only';
    account.submit(panel);
    TestBed.inject(HttpTestingController).expectOne(apiUrl + '/auth/recovery-code').flush({code:'sample'});
    fixture.detectChanges();
    expect(account.password).toBe('');
    expect(panel.textContent).toContain('sample');
    panel.dispatchEvent(new Event('close'));
    expect(account.code).toBe('');
  });
  it('requires explicit confirmation for deletion', () => {
    const fixture = TestBed.createComponent(AccountComponent);
    fixture.componentInstance.mode = 'delete';
    fixture.componentInstance.submit(fixture.nativeElement.querySelector('dialog'));
    TestBed.inject(HttpTestingController).expectNone(apiUrl + '/auth/delete');
  });
});
