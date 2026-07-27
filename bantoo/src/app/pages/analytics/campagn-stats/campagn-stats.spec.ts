import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampagnStats } from './campagn-stats';

describe('CampagnStats', () => {
  let component: CampagnStats;
  let fixture: ComponentFixture<CampagnStats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampagnStats]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampagnStats);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
