import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, MetaDefinition, Title } from '@angular/platform-browser';
import { Lang, SITE_URL } from './content/content';

const LOCALES: Record<Lang, string> = { es: 'es_ES', en: 'en_GB' };

/** Título, descripción, canonical, hreflang y Open Graph de una página bilingüe. */
@Injectable({ providedIn: 'root' })
export class Seo {
  readonly #doc = inject(DOCUMENT);
  readonly #title = inject(Title);
  readonly #meta = inject(Meta);

  /** paths: ruta de esta misma página en cada idioma. */
  update(
    lang: Lang,
    meta: { title: string; description: string },
    paths: Record<Lang, string>,
  ): void {
    const other: Lang = lang === 'es' ? 'en' : 'es';
    const url = SITE_URL + paths[lang];
    this.#doc.documentElement.lang = lang;
    this.#title.setTitle(meta.title);
    const tags: MetaDefinition[] = [
      { name: 'description', content: meta.description },
      { property: 'og:title', content: meta.title },
      { property: 'og:description', content: meta.description },
      { property: 'og:url', content: url },
      { property: 'og:locale', content: LOCALES[lang] },
      { property: 'og:locale:alternate', content: LOCALES[other] },
    ];
    for (const tag of tags) this.#meta.updateTag(tag);
    this.#setLink('canonical', url);
    this.#setLink('alternate', url, lang);
    this.#setLink('alternate', SITE_URL + paths[other], other);
    this.#setLink('alternate', SITE_URL + paths.es, 'x-default');
  }

  /** Crea o actualiza un <link> del head (uno por rel y hreflang). */
  #setLink(rel: string, href: string, hreflang?: string): void {
    const selector = `link[rel="${rel}"]` + (hreflang ? `[hreflang="${hreflang}"]` : '');
    let link = this.#doc.head.querySelector<HTMLLinkElement>(selector);
    if (!link) {
      link = this.#doc.createElement('link');
      link.setAttribute('rel', rel);
      if (hreflang) link.setAttribute('hreflang', hreflang);
      // appendChild y no append: el DOM del prerender (Domino) no implementa append.
      this.#doc.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}
