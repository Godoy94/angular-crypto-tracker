import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { toLinePath, toPoints, trendOf } from '../utils/chart';


/** Mini gráfico de linha (SVG) dos últimos 7 dias. */
@Component({
  selector: 'app-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (points().length > 1) {
      <svg [attr.viewBox]="'0 0 ' + width() + ' ' + height()" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path [attr.d]="path()" fill="none" [attr.stroke]="color()" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      </svg>
    } @else {
      <span class="empty" aria-hidden="true">—</span>
    }
  `,
  styles: `
    :host {
      display: block;
      width: 110px;
      height: 36px;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .empty {
      color: var(--muted);
    }
  `,
})
export class Sparkline {
  readonly values = input<readonly number[]>([]);
  readonly width = input(110);
  readonly height = input(36);

  protected readonly points = computed(() =>
    toPoints(this.values(), { width: this.width(), height: this.height(), padding: 3 }),
  );
  protected readonly path = computed(() => toLinePath(this.points()));
  protected readonly trend = computed(() => trendOf(this.values()));
  protected readonly color = computed(() =>
    this.trend() === 'up' ? 'var(--green)' : this.trend() === 'down' ? 'var(--red)' : 'var(--muted)',
  );
}
