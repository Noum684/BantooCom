import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampagnCreate } from './campagn-create';

describe('CampagnCreate', () => {
  let component: CampagnCreate;
  let fixture: ComponentFixture<CampagnCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CampagnCreate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CampagnCreate);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
