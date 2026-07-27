import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampagnScheduler } from './campagn-scheduler';

describe('CampagnScheduler', () => {
  let component: CampagnScheduler;
  let fixture: ComponentFixture<CampagnScheduler>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampagnScheduler]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampagnScheduler);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
