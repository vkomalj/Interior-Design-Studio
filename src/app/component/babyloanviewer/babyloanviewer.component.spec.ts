import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BabyloanviewerComponent } from './babyloanviewer.component';

describe('BabyloanviewerComponent', () => {
  let component: BabyloanviewerComponent;
  let fixture: ComponentFixture<BabyloanviewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BabyloanviewerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BabyloanviewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
