import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommissionList } from './commission-list';

describe('CommissionList', () => {
  let component: CommissionList;
  let fixture: ComponentFixture<CommissionList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommissionList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommissionList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
