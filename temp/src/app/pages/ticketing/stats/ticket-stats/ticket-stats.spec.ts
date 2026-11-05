import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TicketStatsPage } from './ticket-stats';

describe('TicketStatsPage', () => {
  let component: TicketStatsPage;
  let fixture: ComponentFixture<TicketStatsPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketStatsPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TicketStatsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
