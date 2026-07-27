import { TestBed } from '@angular/core/testing';

import { Marchant } from './marchant';

describe('Marchant', () => {
  let service: Marchant;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Marchant);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
