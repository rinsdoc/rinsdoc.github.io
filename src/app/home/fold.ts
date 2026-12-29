import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/**
 * Detalle secundario: en una columna se abre con un toque y en pantallas anchas está siempre a la
 * vista. Lo que se ve lo decide el CSS (`.fold`, en styles.css), también sin JS; aquí se deja el
 * `<details>` en el mismo estado, para el teclado, los lectores de pantalla y los navegadores sin
 * `::details-content`, donde el CSS no puede abrirlo.
 */
@Directive({ selector: 'details[appFold]', host: { class: 'fold' } })
export class Fold {
  constructor() {
    const el = inject<ElementRef<HTMLDetailsElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const wide = matchMedia('(min-width: 861px)');
      /** Cómo estaba en una columna: al volver a ella se recupera, y nunca se cierra lo ya abierto. */
      let opened = el.open;
      const sync = () => {
        if (wide.matches) {
          opened = el.open;
          el.open = true;
        } else el.open = opened;
        const summary = el.querySelector('summary');
        if (wide.matches) summary?.setAttribute('tabindex', '-1');
        else summary?.removeAttribute('tabindex');
      };
      sync();
      wide.addEventListener('change', sync);
      destroyRef.onDestroy(() => wide.removeEventListener('change', sync));
    });
  }
}
