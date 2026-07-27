import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefuntList } from './refunt-list';

describe('RefuntList', () => {
  let component: RefuntList;
  let fixture: ComponentFixture<RefuntList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefuntList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefuntList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
