import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CurrencyToggle } from '../../shared/components/currency-toggle';
import { MarketService } from '../../core/services/market.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { PortfolioService } from '../../core/services/portfolio.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CurrencyToggle, DatePipe],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly market = inject(MarketService);
  protected readonly watchlist = inject(WatchlistService);
  protected readonly portfolio = inject(PortfolioService);
}
