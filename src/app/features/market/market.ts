import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyService } from '../../core/services/currency.service';
import { MarketService } from '../../core/services/market.service';
import { CoinIcon } from '../../shared/components/coin-icon';
import { Sparkline } from '../../shared/components/sparkline';
import { WatchStar } from '../../shared/components/watch-star';
import { CompactCurrencyPipe, CryptoPricePipe, SignedPercentPipe } from '../../shared/pipes/crypto.pipes';
import { SortKey, SortState, nextSort, searchCoins, sortCoins } from '../../shared/utils/market';

@Component({
  selector: 'app-market',
  imports: [RouterLink, CoinIcon, Sparkline, WatchStar, CryptoPricePipe, CompactCurrencyPipe, SignedPercentPipe],
  templateUrl: './market.html',
  styleUrl: './market.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Market {
  protected readonly market = inject(MarketService);
  protected readonly currency = inject(CurrencyService).currency;

  protected readonly query = signal('');
  protected readonly sort = signal<SortState>({ key: 'rank', direction: 'asc' });

  protected readonly coins = computed(() =>
    sortCoins(searchCoins(this.market.coins(), this.query()), this.sort()),
  );

  protected readonly stats = computed(() => {
    const coins = this.market.coins();
    const changes = coins.map((c) => c.price_change_percentage_24h).filter((v): v is number => v !== null);
    const up = changes.filter((v) => v > 0).length;
    const totalCap = coins.reduce((sum, c) => sum + (c.market_cap ?? 0), 0);
    const best = [...coins]
      .filter((c) => c.price_change_percentage_24h !== null)
      .sort((a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0))[0];
    return { count: coins.length, up, down: changes.length - up, totalCap, best };
  });

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected clearSearch(): void {
    this.query.set('');
  }

  protected sortBy(key: SortKey): void {
    this.sort.update((current) => nextSort(current, key));
  }

  protected ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
    const sort = this.sort();
    if (sort.key !== key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected sortIndicator(key: SortKey): string {
    const sort = this.sort();
    if (sort.key !== key) return '';
    return sort.direction === 'asc' ? '▲' : '▼';
  }

  protected sparkline(values: number[] | undefined): number[] {
    return values ?? [];
  }
}
