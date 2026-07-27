import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarchantList } from './marchant-list';

describe('MarchantList', () => {
  let component: MarchantList;
  let fixture: ComponentFixture<MarchantList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarchantList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarchantList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
