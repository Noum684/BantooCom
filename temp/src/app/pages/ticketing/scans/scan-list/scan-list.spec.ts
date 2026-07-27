import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScanList } from './scan-list';

describe('ScanList', () => {
  let component: ScanList;
  let fixture: ComponentFixture<ScanList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScanList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ScanList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
