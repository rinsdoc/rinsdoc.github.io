import { afterNextRender, Directive, ElementRef, inject, input, OnDestroy } from '@angular/core';

/**
 * Hace aparecer el elemento al entrar en pantalla.
 * El estado oculto solo se aplica con JS activo (clase `js` en <html>),
 * así el HTML prerenderizado se ve completo aunque no cargue el script.
 */
@Directive({
  selector: '[appReveal]',
  host: { class: 'reveal', '[style.--reveal-delay]': 'delay() + "ms"' },
})
export class Reveal implements OnDestroy {
  readonly delay = input(0, {
    alias: 'appReveal',
    transform: (v: number | string) => Number(v) || 0,
  });

  readonly #el = inject(ElementRef<HTMLElement>);
  #observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const el = this.#el.nativeElement as HTMLElement;
      if (!('IntersectionObserver' in window)) {
        el.classList.add('is-visible');
        return;
      }
      this.#observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              el.classList.add('is-visible');
              this.#observer?.disconnect();
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
      );
      this.#observer.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.#observer?.disconnect();
  }
}
