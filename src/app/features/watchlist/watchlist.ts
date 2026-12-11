import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyService } from '../../core/services/currency.service';
import { MarketService } from '../../core/services/market.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { CoinIcon } from '../../shared/components/coin-icon';
import { Sparkline } from '../../shared/components/sparkline';
import { CompactCurrencyPipe, CryptoPricePipe, SignedPercentPipe } from '../../shared/pipes/crypto.pipes';

@Component({
  selector: 'app-watchlist',
  imports: [RouterLink, CoinIcon, Sparkline, CryptoPricePipe, CompactCurrencyPipe, SignedPercentPipe],
  templateUrl: './watchlist.html',
  styleUrl: './watchlist.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Watchlist {
  protected readonly market = inject(MarketService);
  protected readonly watchlist = inject(WatchlistService);
  protected readonly currency = inject(CurrencyService).currency;

  /** Moedas favoritas na ordem em que foram adicionadas (apenas as presentes no top 50). */
  protected readonly coins = computed(() => {
    const byId = new Map(this.market.coins().map((coin) => [coin.id, coin]));
    return this.watchlist
      .watchlist()
      .map((id) => byId.get(id))
      .filter((coin) => coin !== undefined);
  });

  protected remove(id: string): void {
    this.watchlist.remove(id);
  }
}
