import { Component, input } from '@angular/core';
import { StackGroup } from '../../content/content';
import { STACK_ICONS } from '../../content/stack-icons';
import { pad } from '../pad';
import { Reveal } from '../reveal';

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

/** El stack como pilas de libros sobre una balda: un libro por tecnología. */
@Component({
  selector: 'app-stack-shelf',
  imports: [Reveal],
  templateUrl: './stack-shelf.html',
  styleUrl: './stack-shelf.css',
})
export class StackShelf {
  readonly stack = input.required<StackGroup[]>();

  protected readonly icons = STACK_ICONS;
  protected readonly pad = pad;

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
      '--i': i,
      '--p': pile,
      // Cómo cae: algo ladeado y girado, y se endereza al tocar la pila
      '--drop-tilt': `${(rand(pile * 61 + i * 17 + 19) - 0.5) * 9}deg`,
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
