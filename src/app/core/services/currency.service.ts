import { Injectable, effect, signal } from '@angular/core';
import { readStorage, writeStorage } from '../../shared/utils/storage';
import { Currency } from '../models/crypto.models';

export const CURRENCY_KEY = 'crypto:currency';

const isCurrency = (value: unknown): value is Currency => value === 'brl' || value === 'usd';

/** Moeda de cotação escolhida (BRL/USD), persistida no localStorage. */
@Injectable({ providedIn: 'root' })
export class CurrencyService {
  readonly currency = signal<Currency>(readStorage<Currency>(CURRENCY_KEY, 'brl', isCurrency));

  constructor() {
    effect(() => writeStorage(CURRENCY_KEY, this.currency()));
  }

  set(currency: Currency): void {
    this.currency.set(currency);
  }

  toggle(): void {
    this.currency.update((c) => (c === 'brl' ? 'usd' : 'brl'));
  }
}
