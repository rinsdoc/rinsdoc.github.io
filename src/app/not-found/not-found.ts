import { Component, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

/**
 * Página para rutas que no existen. Se prerenderiza en /404 y el build la copia
 * a 404.html, que es la que sirve GitHub Pages para cualquier URL desconocida.
 * No sabemos el idioma de quien llega, así que va en los dos.
 */
@Component({
  selector: 'app-not-found',
  template: `
    <main class="nf">
      <p class="nf__code" aria-hidden="true">404</p>
      <h1 lang="es">Esta página no existe</h1>
      <p lang="en" class="nf__en">This page does not exist</p>
      <div class="nf__links">
        <a class="btn" href="/" hreflang="es">Ir al portfolio</a>
        <a class="btn" href="/en/" hreflang="en">Go to the portfolio</a>
      </div>
    </main>
  `,
  styles: `
    .nf {
      min-height: 100vh;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 0.75rem;
      padding: 2rem;
      text-align: center;
    }
    .nf__code {
      margin: 0;
      font-family: var(--font-serif);
      font-size: clamp(5rem, 18vw, 9rem);
      font-weight: 600;
      line-height: 1;
      color: transparent;
      -webkit-text-stroke: 2px var(--accent);
    }
    h1 {
      font-size: clamp(1.6rem, 4vw, 2.2rem);
    }
    .nf__en {
      margin: 0;
      color: var(--muted);
    }
    .nf__links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.6rem;
      margin-top: 1rem;
    }
  `,
})
export class NotFound {
  constructor() {
    inject(Title).setTitle('404 · Rebeca Insua Docampo');
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }
}
