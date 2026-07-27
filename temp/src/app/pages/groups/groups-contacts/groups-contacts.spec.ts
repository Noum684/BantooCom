import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupsContacts } from './groups-contacts';

describe('GroupsContacts', () => {
  let component: GroupsContacts;
  let fixture: ComponentFixture<GroupsContacts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupsContacts]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupsContacts);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
