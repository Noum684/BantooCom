import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartsCard } from './charts-card';

describe('ChartsCard', () => {
  let component: ChartsCard;
  let fixture: ComponentFixture<ChartsCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartsCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChartsCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
