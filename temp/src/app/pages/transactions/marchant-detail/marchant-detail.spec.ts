import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MarchantDetail } from './marchant-detail';

describe('MarchantDetail', () => {
  let component: MarchantDetail;
  let fixture: ComponentFixture<MarchantDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarchantDetail],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MarchantDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
