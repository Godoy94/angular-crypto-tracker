import { Injectable, computed, effect, signal } from '@angular/core';
import { readStorage, writeStorage } from '../../shared/utils/storage';

export const WATCHLIST_KEY = 'crypto:watchlist';

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

/** Lista de moedas favoritas, persistida no localStorage. */
@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly ids = signal<readonly string[]>(
    [...new Set(readStorage<string[]>(WATCHLIST_KEY, [], isStringArray))],
  );

  readonly watchlist = this.ids.asReadonly();
  readonly count = computed(() => this.ids().length);

  constructor() {
    effect(() => writeStorage(WATCHLIST_KEY, this.ids()));
  }

  has(id: string): boolean {
    return this.ids().includes(id);
  }

  add(id: string): void {
    if (!this.has(id)) this.ids.update((list) => [...list, id]);
  }

  remove(id: string): void {
    this.ids.update((list) => list.filter((item) => item !== id));
  }

  toggle(id: string): void {
    if (this.has(id)) this.remove(id);
    else this.add(id);
  }

  clear(): void {
    this.ids.set([]);
  }
}
