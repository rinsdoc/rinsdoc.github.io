/**
 * Caída de una pila de libros, calculada con una física sencilla y horneada en keyframes:
 * así la reproduce el compositor, sin JS en cada fotograma.
 *
 * - Cada libro cae con gravedad constante y rebota según su peso (los finos, algo más).
 * - Llega ladeado: toca con una esquina y cabecea de una a otra hasta asentarse. El centro
 *   sube lo justo para que la esquina apoye en la pila, sin atravesarla.
 * - Cada golpe se transmite hacia abajo: los libros ya colocados ceden y se recolocan un poco,
 *   menos cuanto más cerca de la balda.
 */

export interface FallingBook {
  /** Grosor, de 1 a 3. */
  weight: number;
  /** Media anchura en px: el brazo sobre el que cabecea. */
  half: number;
  /** Postura final, en grados. */
  tilt: number;
  yaw: number;
  /** Desviación con la que llega, en grados. */
  dropTilt: number;
  dropYaw: number;
}

export interface BookDrop {
  /** Cuándo se suelta y cuándo toca la pila, en ms. */
  start: number;
  land: number;
  duration: number;
  keyframes: Keyframe[];
}

/** Duración de la caída (s) y altura desde la que se suelta (px). */
const FALL = 0.4;
const HEIGHT = 150;
/** Tiempo que se deja para que todo quede quieto tras el último golpe (s). */
const REST = 0.9;
const STEP = 1 / 60;

/** Rebote: fracción de la velocidad que conserva al tocar. */
const restitution = (weight: number) => 0.3 - weight * 0.06;

/** Pulso que sube rápido, se apaga y vale 1 en su máximo. */
const pulse = (t: number, tau: number) => (t <= 0 ? 0 : (t / tau) * Math.exp(1 - t / tau));

const rad = (deg: number) => (deg * Math.PI) / 180;

export function dropPile(books: FallingBook[], delay: number): BookDrop[] {
  // El ritmo se acelera: los primeros caen con calma y los últimos, casi seguidos.
  const starts: number[] = [];
  let at = delay / 1000;
  for (let i = 0; i < books.length; i++) {
    starts.push(at);
    at += Math.max(0.07, 0.17 - i * 0.012);
  }
  const lands = starts.map((s) => s + FALL);
  const end = (lands.at(-1) ?? 0) + REST;

  return books.map((book, i) => {
    const start = starts[i];
    const frames = Math.ceil((end - start) / STEP);
    const keyframes: Keyframe[] = [];

    for (let f = 0; f <= frames; f++) {
      const t = start + f * STEP;
      const u = t - lands[i];
      let y: number;
      let tilt: number;
      let yaw: number;

      if (u < 0) {
        const p = (t - start) / FALL;
        y = -HEIGHT * (1 - p * p);
        tilt = book.dropTilt;
        yaw = book.dropYaw * (1.7 - 0.7 * p);
      } else {
        const air = 2 * restitution(book.weight) * FALL;
        const b = u / air;
        y = b < 1 ? -4 * restitution(book.weight) ** 2 * HEIGHT * b * (1 - b) : 0;
        // Los gordos cabecean más despacio y se paran antes
        tilt =
          book.dropTilt *
          Math.exp(-u / (0.2 - book.weight * 0.025)) *
          Math.cos(2 * Math.PI * (3.6 - book.weight * 0.4) * u);
        yaw = book.dropYaw * Math.exp(-u / 0.11);
      }

      let sink = 0;
      for (let k = Math.max(i, 1); k < books.length; k++) {
        const v = t - lands[k];
        if (v <= 0) break;
        const share = i / k;
        const hit = books[k].weight * share;
        sink += hit * 0.9 * pulse(v, 0.035);
        if (k > i) {
          const side = (i + k) % 2 ? 1 : -1;
          const near = share ** 4;
          yaw += side * near * books[k].weight * 0.7 * pulse(v, 0.06);
          tilt += Math.sign(books[k].dropTilt) * near * 0.35 * pulse(v, 0.05);
        }
      }

      const lift = book.half * Math.sin(Math.abs(rad(tilt)));
      const last = f === frames;
      keyframes.push({
        translate: last ? '0 0' : `0 ${(y - lift + sink).toFixed(2)}px`,
        rotate: `${(book.tilt + (last ? 0 : tilt)).toFixed(3)}deg`,
        transform: `rotateY(${(book.yaw + (last ? 0 : yaw)).toFixed(3)}deg)`,
      });
    }

    return {
      start: start * 1000,
      land: lands[i] * 1000,
      duration: frames * STEP * 1000,
      keyframes,
    };
  });
}
