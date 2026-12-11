import { TestBed } from '@angular/core/testing';
import { CURRENCY_KEY, CurrencyService } from './currency.service';
import { PORTFOLIO_KEY, PortfolioService } from './portfolio.service';
import { WATCHLIST_KEY, WatchlistService } from './watchlist.service';

describe('CurrencyService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('defaults to BRL', () => {
    expect(TestBed.inject(CurrencyService).currency()).toBe('brl');
  });

  it('toggles and persists the choice', () => {
    const service = TestBed.inject(CurrencyService);
    service.toggle();
    TestBed.tick();
    expect(service.currency()).toBe('usd');
    expect(JSON.parse(localStorage.getItem(CURRENCY_KEY) ?? '""')).toBe('usd');
  });

  it('restores a saved currency and ignores invalid values', () => {
    localStorage.setItem(CURRENCY_KEY, '"usd"');
    expect(TestBed.inject(CurrencyService).currency()).toBe('usd');

    TestBed.resetTestingModule();
    localStorage.setItem(CURRENCY_KEY, '"eur"');
    expect(TestBed.inject(CurrencyService).currency()).toBe('brl');
  });
});

describe('WatchlistService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('adds, toggles and removes without duplicates', () => {
    const service = TestBed.inject(WatchlistService);
    service.add('bitcoin');
    service.add('bitcoin');
    service.add('ethereum');
    expect(service.watchlist()).toEqual(['bitcoin', 'ethereum']);
    expect(service.count()).toBe(2);

    service.toggle('bitcoin');
    expect(service.has('bitcoin')).toBe(false);
    service.toggle('solana');
    expect(service.has('solana')).toBe(true);

    service.remove('ethereum');
    expect(service.watchlist()).toEqual(['solana']);
  });

  it('persists to localStorage', () => {
    const service = TestBed.inject(WatchlistService);
    service.add('bitcoin');
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(WATCHLIST_KEY) ?? '[]')).toEqual(['bitcoin']);
  });

  it('restores saved ids and survives corrupted storage', () => {
    localStorage.setItem(WATCHLIST_KEY, '["bitcoin","bitcoin","eth"]');
    expect(TestBed.inject(WatchlistService).watchlist()).toEqual(['bitcoin', 'eth']);

    TestBed.resetTestingModule();
    localStorage.setItem(WATCHLIST_KEY, '{broken');
    expect(TestBed.inject(WatchlistService).watchlist()).toEqual([]);

    TestBed.resetTestingModule();
    localStorage.setItem(WATCHLIST_KEY, '[1,2]');
    expect(TestBed.inject(WatchlistService).watchlist()).toEqual([]);
  });
});

describe('PortfolioService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  const sample = { coinId: 'bitcoin', amount: 0.5, buyPrice: 250_000, currency: 'brl' as const, date: '2026-12-01' };

  it('adds holdings with unique ids', () => {
    const service = TestBed.inject(PortfolioService);
    const a = service.add(sample);
    const b = service.add({ ...sample, coinId: 'ethereum' });
    expect(a.id).not.toBe(b.id);
    expect(service.count()).toBe(2);
    expect(service.holdings()[0]).toMatchObject(sample);
  });

  it('updates and removes holdings', () => {
    const service = TestBed.inject(PortfolioService);
    const a = service.add(sample);
    service.update(a.id, { amount: 1 });
    expect(service.holdings()[0].amount).toBe(1);
    service.remove(a.id);
    expect(service.holdings()).toEqual([]);
  });

  it('persists and restores from localStorage', () => {
    TestBed.inject(PortfolioService).add(sample);
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(PORTFOLIO_KEY) ?? '[]')).toHaveLength(1);

    TestBed.resetTestingModule();
    expect(TestBed.inject(PortfolioService).count()).toBe(1);
  });

  it('ignores invalid stored data', () => {
    localStorage.setItem(PORTFOLIO_KEY, '[{"id":"x"}]');
    expect(TestBed.inject(PortfolioService).count()).toBe(0);
  });

  it('clears the portfolio', () => {
    const service = TestBed.inject(PortfolioService);
    service.add(sample);
    service.clear();
    expect(service.count()).toBe(0);
  });
});
