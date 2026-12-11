import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { COINGECKO_BASE_URL, CoinGeckoApiService } from './coingecko-api.service';

describe('CoinGeckoApiService', () => {
  let api: CoinGeckoApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(CoinGeckoApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the top 50 markets with sparkline', () => {
    api.getMarkets('usd').subscribe();
    const req = http.expectOne((r) => r.url === `${COINGECKO_BASE_URL}/coins/markets`);
    expect(req.request.params.get('vs_currency')).toBe('usd');
    expect(req.request.params.get('per_page')).toBe('50');
    expect(req.request.params.get('sparkline')).toBe('true');
    expect(req.request.params.get('order')).toBe('market_cap_desc');
    req.flush([]);
  });

  it('maps market_chart prices to points', () => {
    let result: { time: number; price: number }[] = [];
    api.getMarketChart('bitcoin', 'brl', '7').subscribe((points) => (result = points));
    const req = http.expectOne((r) => r.url === `${COINGECKO_BASE_URL}/coins/bitcoin/market_chart`);
    expect(req.request.params.get('days')).toBe('7');
    expect(req.request.params.get('vs_currency')).toBe('brl');
    req.flush({ prices: [[1, 10], [2, 20]] });
    expect(result).toEqual([{ time: 1, price: 10 }, { time: 2, price: 20 }]);
  });
});
