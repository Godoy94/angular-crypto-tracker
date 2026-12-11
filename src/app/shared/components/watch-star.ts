import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { WatchlistService } from '../../core/services/watchlist.service';

/** Botão de favoritar (estrela) ligado à watchlist. */
@Component({
  selector: 'app-watch-star',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="star"
      [class.active]="active()"
      [attr.aria-pressed]="active()"
      [attr.aria-label]="(active() ? 'Remover ' : 'Adicionar ') + coinName() + (active() ? ' da' : ' à') + ' watchlist'"
      [attr.title]="active() ? 'Remover da watchlist' : 'Adicionar à watchlist'"
      (click)="toggle($event)"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"
          [attr.fill]="active() ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  `,
  styles: `
    .star {
      display: inline-flex;
      padding: 0.3rem;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }
    .star:hover {
      color: #fbbf24;
      background: var(--surface-2);
    }
    .star.active {
      color: #fbbf24;
    }
  `,
})
export class WatchStar {
  readonly coinId = input.required<string>();
  readonly coinName = input.required<string>();

  private readonly watchlist = inject(WatchlistService);
  protected readonly active = computed(() => this.watchlist.has(this.coinId()));

  protected toggle(event: Event): void {
    // evita navegar quando a estrela está dentro de uma linha/link clicável
    event.preventDefault();
    event.stopPropagation();
    this.watchlist.toggle(this.coinId());
  }
}
