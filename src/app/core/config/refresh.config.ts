import { InjectionToken } from '@angular/core';

/** Intervalo de atualização automática das cotações (ms). */
export const REFRESH_INTERVAL_MS = new InjectionToken<number>('REFRESH_INTERVAL_MS', {
  providedIn: 'root',
  factory: () => 60_000,
});
