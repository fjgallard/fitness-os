import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the Fitness OS shell and updates API status when health responds', async () => {
    const httpTesting = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const healthRequest = httpTesting.expectOne('/api/health');
    healthRequest.flush({
      status: 'ok',
      service: 'fitnessos-api',
      timestamp: '2027-01-01T00:00:00.000Z',
    });

    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Fitness OS');
    expect(compiled.querySelector('[role="status"]')?.textContent).toContain(
      'API ready (fitnessos-api)',
    );

    httpTesting.verify();
  });
});
