import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  map,
  EMPTY,
  merge,
  of,
  switchMap,
  timer,
} from 'rxjs';
import { REFRESH_INTERVAL_MS } from '../config/refresh.config';
import { Currency, DataSource, MarketCoin } from '../models/crypto.models';
import { CoinGeckoApiService } from './coingecko-api.service';
import { CurrencyService } from './currency.service';
import { MockDataService } from './mock-data.service';
import { PageVisibilityService } from './page-visibility.service';

export type MarketStatus = 'loading' | 'ready' | 'refreshing';

export interface MarketState {
  currency: Currency;
  coins: MarketCoin[];
  source: DataSource;
  status: MarketStatus;
  updatedAt: Date | null;
  /** Mensagem amigável quando os dados vieram do fallback. */
  notice: string | null;
}

type LoadResult =
  | { ok: true; coins: MarketCoin[] }
  | { ok: false; error: unknown };

export function describeApiError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 429) {
      return 'A API da CoinGecko atingiu o limite de requisições. Exibindo dados de exemplo.';
    }
    if (error.status === 0) {
      return 'Sem conexão com a API da CoinGecko. Exibindo dados de exemplo.';
    }
  }
  return 'Não foi possível atualizar as cotações agora. Exibindo dados de exemplo.';
}

/**
 * Estado de mercado: busca o top 50 na CoinGecko e atualiza automaticamente com RxJS
 * (`timer` + `switchMap`), pausando quando a aba está oculta e retomando (com atualização
 * imediata) quando ela volta a ficar visível. Se a API falhar ou limitar as requisições,
 * usa os dados de exemplo empacotados e avisa o usuário.
 */
@Injectable({ providedIn: 'root' })
export class MarketService {
  private readonly api = inject(CoinGeckoApiService);
  private readonly mock = inject(MockDataService);
  private readonly currencyService = inject(CurrencyService);
  private readonly visibility = inject(PageVisibilityService);
  private readonly intervalMs = inject(REFRESH_INTERVAL_MS);

  private readonly manualRefresh = new Subject<void>();

  /** A cada emissão dispara uma busca: troca de moeda, atualização manual, ou tique periódico enquanto visível. */
  private readonly triggers$: Observable<Currency> = combineLatest([
    toObservable(this.currencyService.currency),
    this.visibility.visible$,
  ]).pipe(
    switchMap(([currency, visible]) =>
      visible
        ? merge(timer(0, this.intervalMs), this.manualRefresh).pipe(map(() => currency))
        : // aba oculta: pausa a atualização automática (retoma ao voltar, com busca imediata)
          EMPTY,
    ),
  );

  private readonly state$: Observable<MarketState> = this.triggers$.pipe(
    switchMap((currency) =>
      this.api.getMarkets(currency).pipe(
        map((coins): LoadResult => ({ ok: true, coins })),
        catchError((error: unknown) => of<LoadResult>({ ok: false, error })),
        map((result) => this.toState(currency, result)),
      ),
    ),
  );

  readonly state = toSignal(this.state$, {
    initialValue: {
      currency: this.currencyService.currency(),
      coins: [],
      source: 'live',
      status: 'loading',
      updatedAt: null,
      notice: null,
    } satisfies MarketState,
  });

  readonly coins = computed(() => this.state().coins);
  readonly source = computed(() => this.state().source);
  readonly loading = computed(() => this.state().status === 'loading');
  readonly notice = computed(() => this.state().notice);
  readonly updatedAt = computed(() => this.state().updatedAt);
  readonly autoRefreshPaused = computed(() => !this.visibility.visible());

  /** Força uma atualização imediata. */
  refresh(): void {
    this.manualRefresh.next();
  }

  findCoin(id: string): MarketCoin | undefined {
    return this.coins().find((coin) => coin.id === id);
  }

  private toState(currency: Currency, result: LoadResult): MarketState {
    if (result.ok && result.coins.length > 0) {
      return {
        currency,
        coins: result.coins,
        source: 'live',
        status: 'ready',
        updatedAt: new Date(),
        notice: null,
      };
    }
    return {
      currency,
      coins: this.mock.getMarkets(currency),
      source: 'mock',
      status: 'ready',
      updatedAt: new Date(),
      notice: result.ok ? describeApiError(null) : describeApiError(result.error),
    };
  }
}
