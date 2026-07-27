import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarchantDetail } from './marchant-detail';

describe('MarchantDetail', () => {
  let component: MarchantDetail;
  let fixture: ComponentFixture<MarchantDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarchantDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarchantDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
