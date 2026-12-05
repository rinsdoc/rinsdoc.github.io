import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, Component, computed, input, signal } from '@angular/core';
import { Content, Project } from '../../content/content';
import { pad } from '../pad';
import { Reveal } from '../reveal';

/** Un proyecto destacado: capturas (o la maqueta) y la historia de cómo nació. */
@Component({
  // Selector de atributo a propósito: el host tiene que ser el propio <article>,
  // hermano de los demás proyectos, para la rejilla y el borde entre ellos.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'article[appProjectCard]',
  imports: [NgOptimizedImage, Reveal],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
  host: { '[class.project--flip]': 'flip()' },
})
export class ProjectCard {
  readonly project = input.required<Project>({ alias: 'appProjectCard' });
  readonly index = input.required<number>();
  readonly flip = input(false);
  readonly labels = input.required<Content['projects']>();
  /** Ruta de la página del idioma actual, para que los enlaces #ancla no salten al otro idioma. */
  readonly home = input.required<string>();

  /** Captura activa. */
  protected readonly shot = signal(0);
  protected readonly current = computed(() => this.project().shots[this.shot()]);
  protected readonly pad = pad;

  /** Estrellas del repositorio, pedidas a GitHub en el navegador. null hasta que llegan (o si falla). */
  protected readonly stars = signal<number | null>(null);

  constructor() {
    // Solo en el navegador: el HTML prerenderizado no lleva un número que se quedaría viejo.
    afterNextRender(() => {
      const repo = this.project().starsRepo;
      if (repo) void this.#loadStars(repo);
    });
  }

  /**
   * Sin token, la API de GitHub da 60 peticiones por hora a cada IP (en una oficina, a toda la
   * oficina): el dato se guarda unas horas para no gastarlas en cada visita.
   */
  async #loadStars(repo: string): Promise<void> {
    const key = `stars:${repo}`;
    const cached = readCache(key);
    if (cached) {
      this.stars.set(cached.count);
      if (Date.now() - cached.at < STARS_TTL) return;
    }
    try {
      const r = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      const data = r.ok ? ((await r.json()) as { stargazers_count?: unknown }) : null;
      if (typeof data?.stargazers_count !== 'number') return;
      this.stars.set(data.stargazers_count);
      localStorage.setItem(key, JSON.stringify({ count: data.stargazers_count, at: Date.now() }));
    } catch {
      // Sin red, sin cuota o sin localStorage: se queda lo que hubiera (o nada) y ya está.
    }
  }
}

/** Cuánto vale el número guardado antes de volver a preguntar a GitHub. */
const STARS_TTL = 6 * 60 * 60 * 1000;

function readCache(key: string): { count: number; at: number } | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null') as { count?: unknown; at?: unknown };
    return typeof v?.count === 'number' && typeof v.at === 'number'
      ? { count: v.count, at: v.at }
      : null;
  } catch {
    return null;
  }
}
