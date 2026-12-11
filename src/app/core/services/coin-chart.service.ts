import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { ChartPeriod, ChartPoint, Currency, DataSource } from '../models/crypto.models';
import { CoinGeckoApiService } from './coingecko-api.service';
import { describeApiError } from './market.service';
import { MockDataService } from './mock-data.service';

export interface ChartResult {
  points: ChartPoint[];
  source: DataSource;
  notice: string | null;
}

/** Histórico de preço de uma moeda, com fallback para o gráfico de exemplo. */
@Injectable({ providedIn: 'root' })
export class CoinChartService {
  private readonly api = inject(CoinGeckoApiService);
  private readonly mock = inject(MockDataService);

  load(id: string, currency: Currency, days: ChartPeriod): Observable<ChartResult> {
    return this.api.getMarketChart(id, currency, days).pipe(
      map((points): ChartResult => {
        if (points.length > 1) return { points, source: 'live', notice: null };
        return this.fallback(id, currency, days, describeApiError(null));
      }),
      catchError((error: unknown) => of(this.fallback(id, currency, days, describeApiError(error)))),
    );
  }

  private fallback(id: string, currency: Currency, days: ChartPeriod, notice: string): ChartResult {
    return { points: this.mock.getChart(id, currency, days), source: 'mock', notice };
  }
}
