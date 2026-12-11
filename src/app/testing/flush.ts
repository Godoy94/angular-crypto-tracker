import { TestBed } from '@angular/core/testing';

/** Executa effects pendentes e libera o timer(0) do RxJS usado na atualização automática. */
export async function flushAsync(): Promise<void> {
  TestBed.tick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  TestBed.tick();
}
