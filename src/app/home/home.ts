import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CONTACT_LINKS, CONTENT, jobLength, Lang, PHOTO } from '../content/content';
import { STACK_ICONS } from '../content/stack-icons';
import { Reveal } from './reveal';
import { ShiftMock } from './shift-mock';

const SECTIONS = ['experiencia', 'proyectos', 'contacto'] as const;

/** Pseudoaleatorio estable en [0, 1) a partir de una semilla. */
const rand = (seed: number) => ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1;

/** Telas clásicas de encuadernación, para los libros sin color de marca. */
const CLOTHS = ['#7b2d2d', '#2c4a6e', '#2f5d3f', '#8a6a2c', '#5a3866', '#2f5c5c', '#6e4630', '#3a3a3a'];

@Component({
  selector: 'app-home',
  imports: [ShiftMock, Reveal],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly #doc = inject(DOCUMENT);
  readonly #title = inject(Title);
  readonly #meta = inject(Meta);

  protected readonly lang = toSignal(
    inject(ActivatedRoute).data.pipe(map((d) => (d['lang'] as Lang) ?? 'es')),
    { initialValue: 'es' as Lang },
  );
  protected readonly t = computed(() => CONTENT[this.lang()]);
  protected readonly contactLinks = CONTACT_LINKS;
  protected readonly photo = PHOTO;
  protected readonly icons = STACK_ICONS;
  protected readonly jobLength = computed(() => jobLength(this.lang()));
  protected readonly year = new Date().getFullYear();
  /** Índice de la captura activa por proyecto. */
  protected readonly activeShot = signal<Record<string, number>>({});
  /** Email recién copiado: cambia el texto del botón durante unos segundos. */
  protected readonly emailCopied = signal(false);
  #copiedTimer?: ReturnType<typeof setTimeout>;
  /** Sección visible, para marcarla en la navegación. */
  protected readonly activeSection = signal<string | null>(null);

  /** Texto accesible de la barra de reparto. */
  protected readonly splitLabel = computed(() =>
    this.t().experience.split.map((s) => `${s.label} ${s.share}%`).join(', '),
  );

  /** Título partido en [antes, resaltado, después]. */
  protected readonly titleParts = computed(() => {
    const { title, highlight } = this.t().hero;
    const i = title.indexOf(highlight);
    return i < 0 ? [title, '', ''] : [title.slice(0, i), highlight, title.slice(i + highlight.length)];
  });

  constructor() {
    effect(() => {
      const t = this.t();
      this.#doc.documentElement.lang = this.lang();
      this.#title.setTitle(t.meta.title);
      this.#meta.updateTag({ name: 'description', content: t.meta.description });
      this.#meta.updateTag({ property: 'og:title', content: t.meta.title });
      this.#meta.updateTag({ property: 'og:description', content: t.meta.description });
    });

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) this.activeSection.set(e.target.id);
          }
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      for (const id of SECTIONS) {
        const el = this.#doc.getElementById(id);
        if (el) observer.observe(el);
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected shotIndex(id: string): number {
    return this.activeShot()[id] ?? 0;
  }

  protected selectShot(id: string, i: number): void {
    this.activeShot.update((s) => ({ ...s, [id]: i }));
  }

  /**
   * Variables de cada libro: grosor por importancia y un desorden
   * pseudoaleatorio pero estable (largo, fondo, desplazamiento, giro) para que la pila parezca real.
   */
  protected bookStyle(pile: number, i: number, weight: number, color?: string | null): Record<string, string | number> {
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

  /** Copia el email al portapapeles; si no se puede, abre el cliente de correo. */
  protected async copyEmail(href: string): Promise<void> {
    const email = href.replace(/^mailto:/, '');
    const copied = await navigator.clipboard?.writeText(email).then(() => true, () => false) || this.#legacyCopy(email);
    if (!copied) {
      this.#doc.location.href = href;
      return;
    }
    this.emailCopied.set(true);
    clearTimeout(this.#copiedTimer);
    this.#copiedTimer = setTimeout(() => this.emailCopied.set(false), 2500);
  }

  /** Copia con un textarea oculto, para navegadores que bloquean la API del portapapeles. */
  #legacyCopy(text: string): boolean {
    const area = this.#doc.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    this.#doc.body.append(area);
    area.select();
    try {
      return this.#doc.execCommand('copy');
    } catch {
      return false;
    } finally {
      area.remove();
    }
  }

  protected pad(n: number): string {
    return String(n).padStart(2, '0');
  }

  protected toggleTheme(): void {
    const root = this.#doc.documentElement;
    const current = root.dataset['theme'] ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset['theme'] = next;
    localStorage.setItem('theme', next);
  }
}
