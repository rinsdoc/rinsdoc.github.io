import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';

/** Separación entre líneas y entre los puntos de cada una, en px. */
const GAP = 22;
const STEP = 18;
/** Alcance del puntero y cuánto separa las líneas, en px. */
const REACH = 150;
const PART = 15;
/** Lo mismo alrededor del texto (`data-clear`): cuánto se separan y en qué distancia vuelven a su sitio. */
const BEND = 10;
const EASE = 80;
/** Ancho del desvanecido alrededor del texto, en px (menos en pantallas estrechas). */
const FADE = 110;
/** Borde difuso de la goma, en px de su propio dibujo. */
const EDGE = 52;

/** Bloque de texto que las líneas rodean, en coordenadas de la página. */
interface Block {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Forma del trazo en un tramo de la página. */
interface Shape {
  /** Altura de las ondas, en px: 0 = renglones rectos. */
  amp: number;
  /** Cuántas ondas caben a lo ancho. */
  waves: number;
  /** Desfase entre una línea y la siguiente: 0 = todas a la vez. */
  twist: number;
  /** Cuánto se juntan las líneas hacia el centro, de 0 a 1. */
  gather: number;
  /** Fuerza del tinte (`--tone`), si no es la de los proyectos. */
  tint?: number;
}

/**
 * La historia, en el orden de la página: ideas sueltas al presentarme, orden en el trabajo,
 * cada proyecto con su carácter y, al final, todo apunta al contacto.
 */
const SCENES: Record<string, Shape> = {
  intro: { amp: 44, waves: 1.5, twist: 0.16, gather: 0 },
  work: { amp: 5, waves: 1.1, twist: 0.05, gather: 0, tint: 0.11 },
  stack: { amp: 0, waves: 1.1, twist: 0.02, gather: 0, tint: 0.11 },
  spare: { amp: 34, waves: 1.9, twist: 0.2, gather: 0 },
  storygraph: { amp: 10, waves: 1, twist: 0.02, gather: 0 },
  aion: { amp: 58, waves: 1.3, twist: 0.1, gather: 0 },
  turnos: { amp: 4, waves: 4, twist: 0, gather: 0 },
  lume: { amp: 30, waves: 0.8, twist: 0.26, gather: 0 },
  site: { amp: 0, waves: 1, twist: 0.02, gather: 0, tint: 0.11 },
  next: { amp: 26, waves: 1.2, twist: 0.1, gather: 0.6 },
  end: { amp: 48, waves: 1.1, twist: 0.13, gather: 0.35 },
};

/** Los números que se funden de una escena a otra: la forma y el tinte (r, g, b, fuerza). */
type State = [number, number, number, number, number, number, number, number];

/** Fuerza del tinte de cada proyecto sobre el fondo de la página. */
const TINT = 0.13;

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Caja de un elemento sin contar sus transformaciones: las animaciones de entrada no la mueven. */
function boxOf(el: HTMLElement): Block {
  let left = 0;
  let top = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
    left += e.offsetLeft;
    top += e.offsetTop;
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
}

/** Goma de borrar cuadrada y de bordes difusos. Se dibuja una vez y se estira por el centro. */
function eraser(): HTMLCanvasElement {
  const side = EDGE * 2 + 2;
  const c = document.createElement('canvas');
  c.width = c.height = side;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const img = ctx.createImageData(side, side);
  const ramp = (i: number) => smooth(Math.min(i, side - 1 - i) / EDGE);
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) img.data[(y * side + x) * 4 + 3] = 255 * ramp(x) * ramp(y);
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Fondo de toda la página: líneas finas, como el canto de las hojas de un libro, que cambian de
 * forma y de color con el scroll de una pieza (`data-scene`) a la siguiente. Al pasar el ratón se
 * separan, como al abrir un libro, y rodean el texto (`data-clear`) para no cruzarlo: por eso la
 * página no necesita cajas. No se mueve solo: responde al scroll y al puntero.
 */
@Component({
  selector: 'app-line-field',
  template: '<canvas #canvas></canvas>',
  styleUrl: './line-field.css',
  host: { 'aria-hidden': 'true' },
})
export class LineField {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Es decorado: espera a que el navegador termine de arrancar la página (Safari no tiene idle)
      let stop: (() => void) | null = null;
      const run = () => (stop = this.#start());
      const idle = 'requestIdleCallback' in window;
      const id = idle ? requestIdleCallback(run, { timeout: 1000 }) : setTimeout(run, 200);
      destroyRef.onDestroy(() => {
        if (idle) cancelIdleCallback(id as number);
        else clearTimeout(id);
        stop?.();
      });
    });
  }

  #start(): (() => void) | null {
    const host = this.#host.nativeElement;
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const root = document.documentElement;
    const still = matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0;
    let height = 0;
    let frame = 0;
    let scenes: { top: number; state: State }[] = [];
    let blocks: Block[] = [];
    /** Piezas de fondo oscuro en los dos temas (`data-light`): ahí las líneas van claras. */
    let lights: Block[] = [];
    const rubber = eraser();
    const at = { x: 0, y: 0, force: 0 };
    const to = { x: 0, y: 0, force: 0 };
    let scroll = scrollY;

    /** Dónde empieza cada escena y cómo es. Solo se lee la maquetación aquí, no en cada fotograma. */
    const measure = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      // Cambiar el tamaño borra el lienzo: solo si hace falta, y se repinta aquí mismo (ver abajo)
      const resized = canvas.width !== w || canvas.height !== h;
      if (resized) {
        canvas.width = w;
        canvas.height = h;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      scenes = [...document.querySelectorAll<HTMLElement>('[data-scene]')].flatMap((el) => {
        const s = SCENES[el.dataset['scene'] ?? ''];
        if (!s) return [];
        const tone = getComputedStyle(el).getPropertyValue('--tone').trim();
        const rgb = /^#[\da-f]{6}$/i.test(tone)
          ? [1, 3, 5].map((i) => parseInt(tone.slice(i, i + 2), 16))
          : null;
        const [r, g, b] = rgb ?? [0, 0, 0];
        return [
          {
            top: el.getBoundingClientRect().top + scrollY,
            state: [
              s.amp,
              s.waves,
              s.twist,
              s.gather,
              r,
              g,
              b,
              rgb ? (s.tint ?? TINT) : 0,
            ] as State,
          },
        ];
      });
      blocks = [...document.querySelectorAll<HTMLElement>('[data-clear]')].map(boxOf);
      lights = [...document.querySelectorAll<HTMLElement>('[data-light]')].map(boxOf);
      if (resized) {
        // El observador corre después del fotograma: esperar al siguiente enseñaría el lienzo vacío
        cancelAnimationFrame(frame);
        draw();
      } else wake();
    };

    /** Estado en un punto de la página: el paso de una escena a otra ocupa 0,8 pantallas. */
    const stateAt = (y: number): State => {
      const half = height * 0.4;
      let now = scenes[0].state;
      for (const next of scenes.slice(1)) {
        const t = smooth((y - (next.top - half)) / (2 * half));
        if (t === 0) break;
        const from = now;
        now = from.map((v, i) => v + (next.state[i] - v) * t) as State;
        // Sin tinte no hay color que mezclar: se toma el del otro lado, para no pasar por el negro
        if (from[7] === 0) now.splice(4, 3, ...next.state.slice(4, 7));
        else if (next.state[7] === 0 && t < 1) now.splice(4, 3, ...from.slice(4, 7));
      }
      return now;
    };

    /** Borra las líneas bajo un bloque: las esquinas de la goma tal cual y el resto, estirado. */
    const erase = (b: { left: number; right: number; mid: number; half: number }) => {
      const e = Math.min(FADE, width * 0.1);
      const xs = [b.left - e, b.left, b.right, b.right + e].map(Math.round);
      const ys = [b.mid - b.half - e, b.mid - b.half, b.mid + b.half, b.mid + b.half + e].map(
        Math.round,
      );
      const from = [0, EDGE, EDGE + 2, EDGE * 2 + 2];
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          ctx.drawImage(
            rubber,
            from[i],
            from[j],
            from[i + 1] - from[i],
            from[j + 1] - from[j],
            xs[i],
            ys[j],
            xs[i + 1] - xs[i],
            ys[j + 1] - ys[j],
          );
    };

    const draw = () => {
      frame = 0;
      if (!scenes.length || !width) return;
      const calm = still.matches;
      // El trazo persigue al scroll y al puntero con un poco de inercia
      scroll += (scrollY - scroll) * (calm ? 1 : 0.14);
      at.x += (to.x - at.x) * 0.12;
      at.y += (to.y - at.y) * 0.12;
      at.force += (to.force - at.force) * 0.08;

      const [amp, waves, twist, gather, r, g, b, tint] = stateAt(scroll + height / 2);
      ctx.clearRect(0, 0, width, height);
      // El hueco va con el texto, sin la inercia del trazo
      const near = blocks
        .map((b) => ({
          left: b.left,
          right: b.right,
          mid: (b.top + b.bottom) / 2 - scrollY,
          half: (b.bottom - b.top) / 2,
        }))
        .filter((b) => b.mid + b.half > -EASE * 2 && b.mid - b.half < height + EASE * 2);

      const css = getComputedStyle(host);
      ctx.lineWidth = 1;
      /** Color del trazo: cerca del puntero toma el acento y se funde con el resto. */
      const ink = (base: string, accent: string) => {
        if (at.force <= 0.01) return base;
        const glow = ctx.createRadialGradient(at.x, at.y, 0, at.x, at.y, REACH * 1.5);
        glow.addColorStop(0, `color-mix(in srgb, ${accent} ${at.force * 60}%, ${base})`);
        glow.addColorStop(1, base);
        return glow;
      };

      const phase = calm ? 0 : scroll * 0.0021;
      const drift = calm ? 0 : (scroll * 0.12) % GAP;
      const k = (Math.PI * 2 * waves) / Math.max(width, 700);
      // En pantallas estrechas, ondas más bajas: hay menos aire alrededor del texto
      const size = amp * Math.min(1, width / 1100 + 0.3);
      const margin = Math.ceil((size + PART) / GAP) + 1;
      const first = Math.floor((scroll * 0.12) / GAP);

      const path = new Path2D();
      for (let i = -margin; i * GAP < height + margin * GAP; i++) {
        const base = i * GAP - drift;
        // El desfase va con la línea y no con su sitio en pantalla: así no salta al recolocarse
        const turn = (calm ? i : i + first) * twist;
        for (let x = -STEP; x <= width + STEP; x += STEP) {
          let y =
            base +
            size *
              (0.62 * Math.sin(x * k + turn + phase) +
                0.38 * Math.sin(x * k * 0.47 - turn * 0.6 + phase * 1.7));
          if (gather) y += (height / 2 - y) * gather * smooth(x / width);
          if (at.force > 0.01) {
            const dy = y - at.y;
            const d2 = ((x - at.x) ** 2 + dy ** 2) / (REACH * REACH);
            // Hacia arriba las de arriba y hacia abajo las de abajo, sin salto en el centro
            if (d2 < 6) y += PART * at.force * Math.tanh(dy / 14) * Math.exp(-d2 * 1.6);
          }
          // Solo se curvan las que pasan cerca del borde de arriba o del de abajo; las que llegan
          // de lado siguen rectas y se desvanecen, sin escalón
          const free = y;
          for (const b of near) {
            const side = Math.max(b.left - x, x - b.right, 0) / (EASE * 1.6);
            const dy = free - b.mid;
            const edge = (Math.abs(dy) - b.half) / EASE;
            if (side < 2 && Math.abs(edge) < 2)
              y += BEND * Math.tanh(dy / 30) * Math.exp(-2 * (side * side + edge * edge));
          }
          if (x < 0) path.moveTo(x, y);
          else path.lineTo(x, y);
        }
      }
      ctx.strokeStyle = ink(css.color, css.borderTopColor);
      ctx.stroke(path);
      for (const b of lights) {
        const top = b.top - scrollY;
        if (top > height || b.bottom < scrollY) continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, top, width, b.bottom - b.top);
        ctx.clip();
        ctx.clearRect(0, top, width, b.bottom - b.top);
        ctx.strokeStyle = ink('rgb(255 255 255 / 16%)', 'rgb(255 255 255 / 60%)');
        ctx.stroke(path);
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'destination-out';
      for (const b of near) erase(b);
      // El tinte va por debajo de las líneas y no se borra
      ctx.globalCompositeOperation = 'destination-over';
      if (tint > 0.001) {
        ctx.fillStyle = `rgb(${r} ${g} ${b} / ${tint})`;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.globalCompositeOperation = 'source-over';

      const moving =
        Math.abs(scrollY - scroll) > 0.3 ||
        Math.abs(to.force - at.force) > 0.01 ||
        (to.force > 0 && Math.hypot(to.x - at.x, to.y - at.y) > 0.3);
      if (moving) wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || still.matches) return;
      Object.assign(to, { x: e.clientX, y: e.clientY, force: 1 });
      if (at.force < 0.02) Object.assign(at, { x: to.x, y: to.y });
      wake();
    };
    const onLeave = () => {
      to.force = 0;
      wake();
    };
    // La página cambia de alto (imágenes, ventana, fuentes): se recolocan las escenas
    const resize = new ResizeObserver(measure);
    resize.observe(host);
    resize.observe(document.body);
    const theme = new MutationObserver(wake);
    theme.observe(root, { attributeFilter: ['data-theme'] });
    const dark = matchMedia('(prefers-color-scheme: dark)');
    dark.addEventListener('change', wake);
    addEventListener('scroll', wake, { passive: true });
    addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    // Con el lienzo en marcha sobra el tinte fijo de cada proyecto
    root.classList.add('has-field');

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      dark.removeEventListener('change', wake);
      removeEventListener('scroll', wake);
      removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.classList.remove('has-field');
    };
  }
}
