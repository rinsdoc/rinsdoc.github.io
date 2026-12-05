import { DOCUMENT } from '@angular/common';
import { Component, inject, input } from '@angular/core';

/** Alterna entre tema claro y oscuro y recuerda la elección. */
@Component({
  selector: 'app-theme-toggle',
  template: `
    <button
      class="pill"
      type="button"
      (click)="toggle()"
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

  protected toggle(): void {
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
