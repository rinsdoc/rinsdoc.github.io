import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import {
  CONTACT_LINKS,
  CONTENT,
  CV_URL,
  jobLength,
  Lang,
  LANG_PATH,
  PHOTO,
  SITE_REPO,
} from '../content/content';
import { Seo } from '../seo';
import { Fold } from './fold';
import { LineField } from './line-field/line-field';
import { pad } from './pad';
import { ProjectCard } from './project-card/project-card';
import { Reveal } from './reveal';
import { StackShelf } from './stack-shelf/stack-shelf';
import { ThemeToggle } from './theme-toggle/theme-toggle';

// «esta-web» no está en el menú, pero se vigila para que no se quede marcada la sección anterior.
const SECTIONS = ['experiencia', 'proyectos', 'esta-web', 'contacto'] as const;

@Component({
  selector: 'app-home',
  imports: [Fold, LineField, NgOptimizedImage, ProjectCard, Reveal, StackShelf, ThemeToggle],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly #doc = inject(DOCUMENT);

  protected readonly lang = toSignal(
    inject(ActivatedRoute).data.pipe(map((d) => (d['lang'] as Lang | undefined) ?? 'es')),
    { initialValue: 'es' as Lang },
  );
  protected readonly t = computed(() => CONTENT[this.lang()]);
  /** Ruta de la página actual: los enlaces #ancla la llevan delante para no saltar al otro idioma. */
  protected readonly home = computed(() => LANG_PATH[this.lang()]);
  protected readonly contactLinks = CONTACT_LINKS;
  protected readonly photo = PHOTO;
  protected readonly siteRepo = SITE_REPO;
  /** Enlace al CV del idioma actual, o null mientras no haya PDF. */
  protected readonly cv = computed(() => CV_URL?.[this.lang()] ?? null);
  protected readonly jobLength = computed(() => jobLength(this.lang()));
  protected readonly year = new Date().getFullYear();
  protected readonly pad = pad;
  /** Email recién copiado: cambia el texto del botón durante unos segundos. */
  protected readonly emailCopied = signal(false);
  #copiedTimer?: ReturnType<typeof setTimeout>;
  /** Sección visible, para marcarla en la navegación. */
  protected readonly activeSection = signal<string | null>(null);

  /** Texto accesible de la barra de reparto. */
  protected readonly splitLabel = computed(() =>
    this.t()
      .experience.split.map((s) => `${s.label} ${s.share}%`)
      .join(', '),
  );

  constructor() {
    const seo = inject(Seo);
    effect(() => seo.update(this.lang(), this.t().meta, LANG_PATH));

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = this.#doc.defaultView;
      if (!win) return;
      const sections = SECTIONS.map((id) => this.#doc.getElementById(id)).filter(
        (el): el is HTMLElement => !!el,
      );

      /** Destino de un salto por ancla: se mantiene marcado mientras dura el scroll suave. */
      let target: string | null = null;
      let frame = 0;
      let settle: ReturnType<typeof setTimeout> | undefined;

      // Activa la última sección cuyo inicio ya pasó el 40 % de la pantalla; ninguna en el hero
      // y la última al llegar al final, aunque sea demasiado corta para alcanzar esa línea.
      const compute = (): string | null => {
        const root = this.#doc.documentElement;
        if (win.scrollY + win.innerHeight >= root.scrollHeight - 2)
          return sections.at(-1)?.id ?? null;
        const line = win.innerHeight * 0.4;
        let current: string | null = null;
        for (const el of sections) {
          if (el.getBoundingClientRect().top <= line) current = el.id;
        }
        return current;
      };
      const update = () => {
        frame = 0;
        this.activeSection.set(target ?? compute());
      };
      const release = (ms: number) => {
        clearTimeout(settle);
        settle = setTimeout(() => {
          target = null;
          update();
        }, ms);
      };
      const hasScrollEnd = 'onscrollend' in win;
      const onScroll = () => {
        if (!frame) frame = win.requestAnimationFrame(update);
        if (!target) return;
        // El salto ya está en marcha: se suelta al terminar (scrollend o, sin él, tras una pausa).
        if (hasScrollEnd) clearTimeout(settle);
        else release(250);
      };
      const onScrollEnd = () => {
        if (target) release(0);
      };
      const onHash = () => {
        const id = decodeURIComponent(win.location.hash.slice(1));
        target = sections.some((el) => el.id === id) ? id : null;
        update();
        // El scroll suave puede tardar en arrancar; si no llega a moverse, se suelta igualmente.
        if (target) release(1500);
      };
      // Volver a pulsar el ancla que ya está en la URL no lanza hashchange, pero sí hace scroll.
      const onClick = (e: MouseEvent) => {
        const a = (e.target as Element | null)?.closest?.('a[href*="#"]');
        if (!(a instanceof HTMLAnchorElement) || !a.hash) return;
        const samePage = a.pathname === win.location.pathname && a.origin === win.location.origin;
        if (samePage && a.hash === win.location.hash) onHash();
      };

      win.addEventListener('scroll', onScroll, { passive: true });
      win.addEventListener('resize', onScroll, { passive: true });
      win.addEventListener('scrollend', onScrollEnd);
      win.addEventListener('hashchange', onHash);
      this.#doc.addEventListener('click', onClick);
      update();
      destroyRef.onDestroy(() => {
        win.removeEventListener('scroll', onScroll);
        win.removeEventListener('scrollend', onScrollEnd);
        win.removeEventListener('resize', onScroll);
        win.removeEventListener('hashchange', onHash);
        this.#doc.removeEventListener('click', onClick);
        win.cancelAnimationFrame(frame);
        clearTimeout(settle);
      });
    });
  }

  /** Copia el email al portapapeles; si no se puede, abre el cliente de correo. */
  protected async copyEmail(href: string): Promise<void> {
    const email = href.replace(/^mailto:/, '');
    const copied =
      (await navigator.clipboard?.writeText(email).then(
        () => true,
        () => false,
      )) || this.#legacyCopy(email);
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
}
