import { BreakpointObserver } from '@angular/cdk/layout';
import { Store } from '@ngrx/store';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { of, Subject } from 'rxjs';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let versionUpdates: Subject<VersionReadyEvent>;
  let checkForUpdate: jasmine.Spy;

  beforeEach(async () => {
    versionUpdates = new Subject<VersionReadyEvent>();
    checkForUpdate = jasmine.createSpy().and.resolveTo(false);

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, AppComponent],
      providers: [
        {
          provide: BreakpointObserver,
          useValue: { observe: () => of({ matches: false }) },
        },
        {
          provide: SwUpdate,
          useValue: {
            isEnabled: true,
            versionUpdates,
            checkForUpdate,
          },
        },
        {
          provide: Store,
          useValue: { select: () => of(false), dispatch: jasmine.createSpy() },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('checks for updates when the app starts', () => {
    const fixture = TestBed.createComponent(AppComponent);

    fixture.componentInstance.ngOnInit();

    expect(checkForUpdate).toHaveBeenCalledTimes(1);
    fixture.destroy();
  });

  it('checks for updates again when connectivity returns', async () => {
    const fixture = TestBed.createComponent(AppComponent);

    fixture.componentInstance.ngOnInit();
    await Promise.resolve();
    window.dispatchEvent(new Event('online'));

    expect(checkForUpdate).toHaveBeenCalledTimes(2);
    fixture.destroy();
  });
});
