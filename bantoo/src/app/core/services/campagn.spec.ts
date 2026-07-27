import { TestBed } from '@angular/core/testing';

import { Campagn } from './campagn';

describe('Campagn', () => {
  let service: Campagn;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Campagn);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
