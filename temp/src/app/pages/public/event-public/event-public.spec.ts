import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { EventPublic } from './event-public';

describe('EventPublic', () => {
  let component: EventPublic;
  let fixture: ComponentFixture<EventPublic>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventPublic],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(EventPublic);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
