import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MarchantList } from './marchant-list';

describe('MarchantList', () => {
  let component: MarchantList;
  let fixture: ComponentFixture<MarchantList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarchantList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MarchantList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
