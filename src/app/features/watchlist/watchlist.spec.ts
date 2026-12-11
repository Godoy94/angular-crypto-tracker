import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { COINGECKO_BASE_URL } from '../../core/services/coingecko-api.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { MARKET_BRL } from '../../testing/fixtures';
import { flushAsync } from '../../testing/flush';
import { Watchlist } from './watchlist';

describe('Watchlist page', () => {
  let fixture: ComponentFixture<Watchlist>;
  let http: HttpTestingController;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render(): Promise<void> {
    fixture = TestBed.createComponent(Watchlist);
    await fixture.whenStable();
    await flushAsync();
    http.match((r) => r.url === `${COINGECKO_BASE_URL}/coins/markets`).forEach((r) => r.flush(MARKET_BRL));
    await fixture.whenStable();
  }

  it('shows an empty state', async () => {
    await render();
    expect(el().textContent).toContain('Sua watchlist está vazia');
  });

  it('lists favorite coins in the order they were added', async () => {
    const watchlist = TestBed.inject(WatchlistService);
    watchlist.add('solana');
    watchlist.add('bitcoin');
    await render();
    const names = Array.from(el().querySelectorAll('.coin__name')).map((n) => n.textContent?.trim());
    expect(names).toEqual(['Solana', 'Bitcoin']);
  });

  it('removes a coin from the watchlist', async () => {
    const watchlist = TestBed.inject(WatchlistService);
    watchlist.add('bitcoin');
    await render();
    el().querySelector<HTMLButtonElement>('button[aria-label="Remover Bitcoin da watchlist"]')!.click();
    await fixture.whenStable();
    expect(watchlist.count()).toBe(0);
    expect(el().textContent).toContain('Sua watchlist está vazia');
  });
});
