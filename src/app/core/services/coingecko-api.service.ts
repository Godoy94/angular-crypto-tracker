import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ChartPeriod, ChartPoint, Currency, MarketCoin } from '../models/crypto.models';

export const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';
export const MARKET_PAGE_SIZE = 50;

/** Acesso HTTP à API pública (sem chave) da CoinGecko. */
@Injectable({ providedIn: 'root' })
export class CoinGeckoApiService {
  private readonly http = inject(HttpClient);

  getMarkets(currency: Currency): Observable<MarketCoin[]> {
    const params = new HttpParams()
      .set('vs_currency', currency)
      .set('order', 'market_cap_desc')
      .set('per_page', MARKET_PAGE_SIZE)
      .set('page', 1)
      .set('sparkline', true)
      .set('price_change_percentage', '24h');
    return this.http.get<MarketCoin[]>(`${COINGECKO_BASE_URL}/coins/markets`, { params });
  }

  /** Preços de moedas específicas (usado pela watchlist/carteira se a moeda não estiver no top 50). */
  getMarketsByIds(currency: Currency, ids: readonly string[]): Observable<MarketCoin[]> {
    const params = new HttpParams()
      .set('vs_currency', currency)
      .set('ids', ids.join(','))
      .set('sparkline', false);
    return this.http.get<MarketCoin[]>(`${COINGECKO_BASE_URL}/coins/markets`, { params });
  }

  getMarketChart(id: string, currency: Currency, days: ChartPeriod): Observable<ChartPoint[]> {
    const params = new HttpParams().set('vs_currency', currency).set('days', days);
    return this.http
      .get<{ prices: [number, number][] }>(`${COINGECKO_BASE_URL}/coins/${encodeURIComponent(id)}/market_chart`, {
        params,
      })
      .pipe(map((response) => response.prices.map(([time, price]) => ({ time, price }))));
  }
}
