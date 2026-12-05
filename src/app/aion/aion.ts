import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { AION_PATH, CONTENT, Lang, LANG_PATH } from '../content/content';
import { pad } from '../home/pad';
import { Reveal } from '../home/reveal';
import { ThemeToggle } from '../home/theme-toggle/theme-toggle';
import { Seo } from '../seo';

/** «Más información» de AION 2 Panel: por qué el código es privado y algunos fragmentos. */
@Component({
  selector: 'app-aion',
  imports: [Reveal, ThemeToggle],
  templateUrl: './aion.html',
  styleUrl: './aion.css',
})
export class Aion {
  protected readonly lang = toSignal(
    inject(ActivatedRoute).data.pipe(map((d) => (d['lang'] as Lang | undefined) ?? 'es')),
    { initialValue: 'es' as Lang },
  );
  protected readonly c = computed(() => CONTENT[this.lang()]);
  protected readonly p = computed(() => this.c().aion);
  protected readonly home = computed(() => LANG_PATH[this.lang()]);
  protected readonly otherLang = computed<Lang>(() => (this.lang() === 'es' ? 'en' : 'es'));
  protected readonly otherHref = computed(() => AION_PATH[this.otherLang()]);
  protected readonly pad = pad;

  constructor() {
    const seo = inject(Seo);
    effect(() => seo.update(this.lang(), this.p().meta, AION_PATH));
  }
}
