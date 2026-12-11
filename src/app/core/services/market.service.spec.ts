import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MARKET_BRL } from '../../testing/fixtures';
import { VisibilityController } from '../../testing/visibility';
import { REFRESH_INTERVAL_MS } from '../config/refresh.config';
import { COINGECKO_BASE_URL } from './coingecko-api.service';
import { CurrencyService } from './currency.service';
import { MarketService } from './market.service';

const MARKETS_URL = `${COINGECKO_BASE_URL}/coins/markets`;

describe('MarketService', () => {
  let http: HttpTestingController;
  let visibility: VisibilityController;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: REFRESH_INTERVAL_MS, useValue: 60_000 },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    visibility = new VisibilityController(TestBed.inject(DOCUMENT));
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  function requests(currency: string) {
    TestBed.tick();
    vi.advanceTimersByTime(0);
    return http.match((req) => req.url === MARKETS_URL && req.params.get('vs_currency') === currency);
  }

  it('loads the market on start and exposes live data', () => {
    const service = TestBed.inject(MarketService);
    expect(service.loading()).toBe(true);

    const [req] = requests('brl');
    expect(req.request.params.get('sparkline')).toBe('true');
    req.flush(MARKET_BRL);

    expect(service.loading()).toBe(false);
    expect(service.coins()).toHaveLength(4);
    expect(service.source()).toBe('live');
    expect(service.notice()).toBeNull();
    expect(service.updatedAt()).toBeInstanceOf(Date);
  });

  it('refreshes automatically every minute with timer + switchMap', () => {
    const service = TestBed.inject(MarketService);
    requests('brl')[0].flush(MARKET_BRL);

    vi.advanceTimersByTime(59_000);
    expect(requests('brl')).toHaveLength(0);

    vi.advanceTimersByTime(1_000);
    const next = requests('brl');
    expect(next).toHaveLength(1);
    next[0].flush(MARKET_BRL.map((c) => ({ ...c, current_price: 1 })));
    expect(service.coins()[0].current_price).toBe(1);

    vi.advanceTimersByTime(60_000);
    expect(requests('brl')).toHaveLength(1);
    http.match(() => true).forEach((r) => r.flush(MARKET_BRL));
  });

  it('pauses auto-refresh while the tab is hidden and refreshes immediately when visible again', () => {
    const service = TestBed.inject(MarketService);
    requests('brl')[0].flush(MARKET_BRL);

    visibility.set(true);
    expect(service.autoRefreshPaused()).toBe(true);
    vi.advanceTimersByTime(5 * 60_000);
    expect(requests('brl')).toHaveLength(0);

    visibility.set(false);
    expect(service.autoRefreshPaused()).toBe(false);
    const resumed = requests('brl');
    expect(resumed).toHaveLength(1);
    resumed[0].flush(MARKET_BRL);
  });

  it('refreshes on demand', () => {
    const service = TestBed.inject(MarketService);
    requests('brl')[0].flush(MARKET_BRL);

    service.refresh();
    expect(requests('brl')).toHaveLength(1);
    http.match(() => true).forEach((r) => r.flush(MARKET_BRL));
  });

  it('reloads in the new currency when the currency changes', () => {
    const service = TestBed.inject(MarketService);
    requests('brl')[0].flush(MARKET_BRL);

    TestBed.inject(CurrencyService).set('usd');
    const usd = requests('usd');
    expect(usd).toHaveLength(1);
    usd[0].flush(MARKET_BRL);
    expect(service.state().currency).toBe('usd');
  });

  it('falls back to bundled mock data with a friendly message on HTTP 429', () => {
    const service = TestBed.inject(MarketService);
    requests('brl')[0].flush({ error: 'rate limited' }, { status: 429, statusText: 'Too Many Requests' });

    expect(service.source()).toBe('mock');
    expect(service.coins().length).toBe(50);
    expect(service.notice()).toContain('limite de requisições');
    expect(service.loading()).toBe(false);
  });

  it('falls back on network errors', () => {
    const service = TestBed.inject(MarketService);
    requests('brl')[0].error(new ProgressEvent('error'), { status: 0 });

    expect(service.source()).toBe('mock');
    expect(service.notice()).toContain('Sem conexão');
  });

  it('recovers to live data on the next successful refresh', () => {
    const service = TestBed.inject(MarketService);
    requests('brl')[0].flush({}, { status: 500, statusText: 'Server Error' });
    expect(service.source()).toBe('mock');

    service.refresh();
    requests('brl')[0].flush(MARKET_BRL);
    expect(service.source()).toBe('live');
    expect(service.notice()).toBeNull();
  });
});

