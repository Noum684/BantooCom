import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { PaymentDetail } from './payment-detail';

describe('PaymentDetail', () => {
  let component: PaymentDetail;
  let fixture: ComponentFixture<PaymentDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentDetail],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
