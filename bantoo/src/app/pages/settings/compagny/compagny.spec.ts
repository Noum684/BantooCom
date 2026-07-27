import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Compagny } from './compagny';

describe('Compagny', () => {
  let component: Compagny;
  let fixture: ComponentFixture<Compagny>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Compagny]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Compagny);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
