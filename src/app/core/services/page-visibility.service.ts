import { DOCUMENT, Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, distinctUntilChanged, fromEvent, map, startWith } from 'rxjs';

/** Emite `true`/`false` conforme a aba fica visível ou oculta. */
@Injectable({ providedIn: 'root' })
export class PageVisibilityService {
  private readonly document = inject(DOCUMENT);

  readonly visible$: Observable<boolean> = fromEvent(this.document, 'visibilitychange').pipe(
    map(() => !this.document.hidden),
    startWith(!this.document.hidden),
    distinctUntilChanged(),
  );

  readonly visible = toSignal(this.visible$, { initialValue: !this.document.hidden });
}
