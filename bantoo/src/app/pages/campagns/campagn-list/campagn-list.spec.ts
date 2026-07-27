import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampagnList } from './campagn-list';

describe('CampagnList', () => {
  let component: CampagnList;
  let fixture: ComponentFixture<CampagnList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampagnList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampagnList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
