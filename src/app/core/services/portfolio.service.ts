import { Injectable, computed, effect, signal } from '@angular/core';
import { readStorage, writeStorage } from '../../shared/utils/storage';
import { Holding, NewHolding } from '../models/crypto.models';

export const PORTFOLIO_KEY = 'crypto:portfolio';

const isHolding = (value: unknown): value is Holding => {
  if (typeof value !== 'object' || value === null) return false;
  const h = value as Record<string, unknown>;
  return (
    typeof h['id'] === 'string' &&
    typeof h['coinId'] === 'string' &&
    typeof h['amount'] === 'number' &&
    Number.isFinite(h['amount']) &&
    typeof h['buyPrice'] === 'number' &&
    Number.isFinite(h['buyPrice']) &&
    (h['currency'] === 'brl' || h['currency'] === 'usd') &&
    typeof h['date'] === 'string'
  );
};

const isHoldingArray = (value: unknown): value is Holding[] => Array.isArray(value) && value.every(isHolding);

let counter = 0;
export function createHoldingId(): string {
  counter += 1;
  return `h-${Date.now().toString(36)}-${counter}`;
}

/** Carteira simulada: posições (quantidade + preço médio) salvas no localStorage. */
@Injectable({ providedIn: 'root' })
export class PortfolioService {
  private readonly items = signal<readonly Holding[]>(
    readStorage<Holding[]>(PORTFOLIO_KEY, [], isHoldingArray),
  );

  readonly holdings = this.items.asReadonly();
  readonly count = computed(() => this.items().length);

  constructor() {
    effect(() => writeStorage(PORTFOLIO_KEY, this.items()));
  }

  add(holding: NewHolding): Holding {
    const created: Holding = { ...holding, id: createHoldingId() };
    this.items.update((list) => [...list, created]);
    return created;
  }

  update(id: string, changes: Partial<NewHolding>): void {
    this.items.update((list) => list.map((item) => (item.id === id ? { ...item, ...changes, id } : item)));
  }

  remove(id: string): void {
    this.items.update((list) => list.filter((item) => item.id !== id));
  }

  clear(): void {
    this.items.set([]);
  }
}
