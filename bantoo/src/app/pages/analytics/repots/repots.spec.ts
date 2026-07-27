import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Repots } from './repots';

describe('Repots', () => {
  let component: Repots;
  let fixture: ComponentFixture<Repots>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Repots]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Repots);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
