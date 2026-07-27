import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampagnDetail } from './campagn-detail';

describe('CampagnDetail', () => {
  let component: CampagnDetail;
  let fixture: ComponentFixture<CampagnDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampagnDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampagnDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
