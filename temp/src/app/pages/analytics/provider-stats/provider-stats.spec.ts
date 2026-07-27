import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderStats } from './provider-stats';

describe('ProviderStats', () => {
  let component: ProviderStats;
  let fixture: ComponentFixture<ProviderStats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProviderStats]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProviderStats);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
