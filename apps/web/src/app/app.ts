import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { type HealthResponse } from '@fitnessos/shared/contracts';
import { SurfaceCardComponent } from '@fitnessos/shared/ui';
import { formatLocalDateKey } from '@fitnessos/shared/util';
import { catchError, of } from 'rxjs';

/**
 * Root shell component for the Fitness OS installable mobile web app.
 */
@Component({
  imports: [RouterOutlet, SurfaceCardComponent],
  selector: 'fos-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  /**
   * Angular HTTP client used to verify connectivity with the NestJS `/api/health` endpoint.
   */
  private readonly httpClient = inject(HttpClient);

  /**
   * Canonical local date key derived through the shared universal timezone helper.
   */
  protected readonly localDateKey = formatLocalDateKey(
    new Date(),
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );

  /**
   * Latest readiness payload returned by `/api/health`, or `null` when offline or unreachable.
   */
  protected readonly apiHealth = toSignal(
    this.httpClient
      .get<HealthResponse>('/api/health')
      .pipe(catchError(() => of(null))),
    { initialValue: null },
  );

  /**
   * Plain status message shown in the shell status region for the API health check.
   */
  protected readonly apiStatusLabel = computed(() => {
    const health = this.apiHealth();

    if (health === null) {
      return 'API offline (start apps/api to connect)';
    }

    return `API ready (${health.service})`;
  });
}
