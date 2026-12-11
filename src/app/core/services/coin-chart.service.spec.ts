import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { COINGECKO_BASE_URL } from './coingecko-api.service';
import { ChartResult, CoinChartService } from './coin-chart.service';

describe('CoinChartService', () => {
  let service: CoinChartService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CoinChartService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const url = (id: string) => `${COINGECKO_BASE_URL}/coins/${id}/market_chart`;

  it('returns live chart data', () => {
    let result: ChartResult | undefined;
    service.load('bitcoin', 'brl', '7').subscribe((r) => (result = r));
    http.expectOne((r) => r.url === url('bitcoin')).flush({ prices: [[1, 1], [2, 2]] });
    expect(result?.source).toBe('live');
    expect(result?.points).toHaveLength(2);
  });

  it('falls back to the example chart on 429', () => {
    let result: ChartResult | undefined;
    service.load('bitcoin', 'brl', '30').subscribe((r) => (result = r));
    http.expectOne((r) => r.url === url('bitcoin')).flush({}, { status: 429, statusText: 'Too Many Requests' });
    expect(result?.source).toBe('mock');
    expect(result?.notice).toContain('limite');
    expect(result!.points.length).toBeGreaterThan(10);
  });
});
