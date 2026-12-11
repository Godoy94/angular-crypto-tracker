
/** Controla `document.hidden` nos testes e dispara `visibilitychange`. */
export class VisibilityController {
  private hidden = false;

  constructor(private readonly document: Document) {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => this.hidden });
  }

  set(hidden: boolean): void {
    this.hidden = hidden;
    this.document.dispatchEvent(new Event('visibilitychange'));
  }
}

