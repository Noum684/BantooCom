import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TemplateCreate } from './template-create';

describe('TemplateCreate', () => {
  let component: TemplateCreate;
  let fixture: ComponentFixture<TemplateCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateCreate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TemplateCreate);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
