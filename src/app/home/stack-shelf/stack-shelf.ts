import { afterNextRender, Component, DestroyRef, ElementRef, inject, input } from '@angular/core';
import { StackGroup } from '../../content/content';
import { STACK_ICONS } from '../../content/stack-icons';
import { pad } from '../pad';
import { dropPile } from './book-drop';

/** Pseudoaleatorio estable en [0, 1) a partir de una semilla. */
const rand = (seed: number) => (((Math.sin(seed * 12.9898) * 43758.5453) % 1) + 1) % 1;

/** Telas clásicas de encuadernación, para los libros sin color de marca. */
const CLOTHS = [
  '#7b2d2d',
  '#2c4a6e',
  '#2f5d3f',
  '#8a6a2c',
  '#5a3866',
  '#2f5c5c',
  '#6e4630',
  '#3a3a3a',
];

/**
 * El stack como pilas de libros sobre una balda: un libro por tecnología.
 * Las pilas se montan al llegar a ellas.
 */
@Component({
  selector: 'app-stack-shelf',
  templateUrl: './stack-shelf.html',
  styleUrl: './stack-shelf.css',
})
export class StackShelf {
  readonly stack = input.required<StackGroup[]>();
  readonly hint = input.required<string>();

  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly icons = STACK_ICONS;
  protected readonly pad = pad;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const host = this.#host.nativeElement;
      const piles = [...host.querySelectorAll<HTMLElement>('.pile')];
      if (!('IntersectionObserver' in window)) {
        host.classList.add('is-near');
        for (const pile of piles) pile.classList.add('is-stacked');
        return;
      }
      const approach = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          host.classList.add('is-near');
          approach.disconnect();
        },
        { rootMargin: '80% 0px' },
      );
      approach.observe(host);
      // Se vigila el rótulo, al pie de la pila: los primeros libros caen abajo del todo,
      // y con el borde de arriba como señal caerían fuera de la pantalla.
      const observer = new IntersectionObserver(
        (entries) => {
          let order = 0;
          for (const e of entries) {
            const pile = e.target.closest<HTMLElement>('.pile');
            if (!pile || !e.isIntersecting) continue;
            observer.unobserve(e.target);
            this.#drop(pile, order++ * 160);
          }
        },
        { rootMargin: '0px 0px 15% 0px' },
      );
      for (const pile of piles) {
        const label = pile.querySelector('.pile__label');
        if (label) observer.observe(label);
      }
      destroyRef.onDestroy(() => {
        approach.disconnect();
        observer.disconnect();
      });
    });
  }

  /**
   * Encuadernación, según lo que pesa cada tecnología: las imprescindibles van en piel con
   * nervios; el resto alterna tela y sobrecubierta de papel. Algunos llevan el canto pintado.
   */
  protected binding(pile: number, i: number, weight: number): string {
    const r = rand(pile * 37 + i * 13 + 4);
    const cover =
      weight === 3 || (weight === 2 && r < 0.4) ? 'leather' : r > 0.55 ? 'jacket' : 'cloth';
    return `book--${cover}${rand(pile * 29 + i * 19 + 8) > 0.6 ? ' book--sprayed' : ''}`;
  }

  /** Deja caer los libros de una pila, de abajo arriba. */
  #drop(pile: HTMLElement, delay: number): void {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const books = [...pile.querySelectorAll<HTMLElement>('.book')];
      const num = (el: HTMLElement, name: string) =>
        parseFloat(el.style.getPropertyValue(name)) || 0;
      const drops = dropPile(
        books.map((el) => ({
          weight: num(el, '--w'),
          half: el.offsetWidth / 2,
          tilt: num(el, '--tilt'),
          yaw: num(el, '--yaw'),
          dropTilt: num(el, '--drop-tilt'),
          dropYaw: num(el, '--drop-yaw'),
        })),
        delay,
      );
      drops.forEach((d, i) => {
        books[i].style.setProperty('--drop-at', `${d.start}ms`);
        books[i].style.setProperty('--land-at', `${d.land}ms`);
        books[i].animate(d.keyframes, {
          delay: d.start,
          duration: d.duration,
          fill: 'backwards',
        });
      });
    }
    pile.classList.add('is-stacked');
  }

  /**
   * Variables de cada libro: grosor por importancia y un desorden
   * pseudoaleatorio pero estable (largo, fondo, desplazamiento, giro) para que la pila parezca real.
   */
  protected bookStyle(
    pile: number,
    i: number,
    weight: number,
    color?: string | null,
  ): Record<string, string | number> {
    const a = rand(pile * 31 + i + 1);
    const b = rand(pile * 17 + i * 7 + 3);
    const turn = this.bookTurn(pile, i);
    const yaw = turn ? (turn === 'left' ? 1 : -1) * (12 + rand(pile * 7 + i * 13 + 5) * 12) : 0;
    const style: Record<string, string | number> = {
      '--w': weight,
      // Cómo cae: algo ladeado y girado, y se endereza al tocar la pila
      '--drop-tilt': `${(rand(pile * 61 + i * 17 + 19) - 0.5) * 8}deg`,
      '--drop-yaw': `${(rand(pile * 43 + i * 23 + 29) - 0.5) * 36}deg`,
      '--len': `${(turn ? 76 : 84) + a * 16}%`,
      '--d': `${8 + rand(pile * 23 + i * 5 + 11) * 2.5}rem`,
      '--shift': `${(b - 0.5) * 1.4}rem`,
      '--tilt': `${!turn && b > 0.8 ? (a - 0.5) * 2.4 : 0}deg`,
      '--yaw': `${yaw}deg`,
      // Cada tela sale un poco más clara u oscura, para que no haya dos lomos idénticos
      '--lj': ((rand(pile * 41 + i * 3 + 13) - 0.5) * 0.08).toFixed(3),
    };
    if (color) style['--brand'] = color;
    else style['--cloth'] = CLOTHS[Math.floor(rand(pile * 19 + i * 29 + 2) * CLOTHS.length)];
    return style;
  }

  /**
   * Algunos libros están girados sobre el eje vertical, así que se ve su canto
   * (el bloque de páginas). Devuelve el lado que asoma, o null si se ve solo el lomo.
   */
  protected bookTurn(pile: number, i: number): 'left' | 'right' | null {
    // El de abajo siempre recto: es la base de la pila
    if (i === 0) return null;
    const c = rand(pile * 53 + i * 11 + 7);
    if (c < 0.16) return 'left';
    if (c < 0.32) return 'right';
    return null;
  }
}
