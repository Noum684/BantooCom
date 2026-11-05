import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LegalConsent } from './legal-consent';

describe('LegalConsent', () => {
  let component: LegalConsent;
  let fixture: ComponentFixture<LegalConsent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalConsent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LegalConsent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
