import { DOCUMENT } from '@angular/common';
import { Component, inject, input } from '@angular/core';

/** Alterna entre tema claro y oscuro y recuerda la elección. */
@Component({
  selector: 'app-theme-toggle',
  template: `
    <button
      class="pill"
      type="button"
      (click)="toggle($event)"
      [attr.aria-label]="label()"
      [title]="label()"
    >
      <span class="theme-icon" aria-hidden="true"></span>
    </button>
  `,
  styleUrl: './theme-toggle.css',
})
export class ThemeToggle {
  readonly label = input.required<string>();

  readonly #doc = inject(DOCUMENT);

  /** El tema nuevo se abre en círculo desde el botón, como al encender una lámpara. */
  protected toggle(e: Event): void {
    const doc = this.#doc;
    const win = doc.defaultView;
    const still = win?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? true;
    if (!win || still || !('startViewTransition' in doc)) {
      this.#apply();
      return;
    }
    const box = (e.currentTarget as Element).getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const r = Math.hypot(Math.max(x, win.innerWidth - x), Math.max(y, win.innerHeight - y));
    doc
      .startViewTransition(() => this.#apply())
      .ready.then(() =>
        doc.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          {
            duration: 650,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => {
        // Transición saltada (pestaña oculta, otra en curso): el tema ya ha cambiado igual.
      });
  }

  #apply(): void {
    const root = this.#doc.documentElement;
    const win = this.#doc.defaultView;
    const prefersDark = win?.matchMedia('(prefers-color-scheme: dark)').matches ?? false;
    const current = root.dataset['theme'] ?? (prefersDark ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset['theme'] = next;
    try {
      win?.localStorage.setItem('theme', next);
    } catch {
      // Sin almacenamiento (modo privado, cookies bloqueadas): el tema dura hasta recargar.
    }
  }
}
