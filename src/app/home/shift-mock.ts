import { Component, input } from '@angular/core';

interface Day {
  n: number;
  code: string;
  state?: 'changed' | 'swap';
  holiday?: boolean;
  weekend?: boolean;
}

/**
 * Maqueta estática del calendario del Comparador de Turnos.
 * Datos y nombres inventados: no sale nada de las planillas reales.
 */
const CODES = ['M34', 'M34', 'T21', 'L', 'N3', 'N3', 'Rn', 'L', 'M34', 'T21', 'T21', 'L', 'L', 'N3', 'M34', 'M34', 'TP', 'L', 'N3', 'N3', 'Rn', 'L', 'M34', 'T21', 'MENF', 'L', 'L', 'M34', 'T21', 'N3', 'Rn'];

@Component({
  selector: 'app-shift-mock',
  template: `
    <div class="mock" aria-hidden="true">
      <div class="mock__bar">
        <span class="mock__dots"><i></i><i></i><i></i></span>
        <span>Comparador de Turnos</span>
      </div>
      <div class="mock__body">
        <aside class="mock__side">
          <span class="is-active">Mis turnos</span>
          <span>Cambios</span>
          <span>Informes</span>
          <span class="mock__who">Marta Iglesias</span>
        </aside>
        <div class="mock__cal">
          <p class="mock__month">{{ labels().month }} 2026</p>
          <div class="mock__grid">
            @for (h of heads; track $index) {
              <span class="mock__head">{{ h }}</span>
            }
            <span></span><span></span><span></span>
            @for (d of days; track d.n) {
              <span class="mock__day" [class.is-changed]="d.state === 'changed'" [class.is-swap]="d.state === 'swap'"
                    [class.is-off]="d.code === 'L' || d.code === 'Rn'" [class.is-weekend]="d.weekend">
                <b [class.is-holiday]="d.holiday">{{ d.n }}</b>
                <span>{{ d.code }}</span>
              </span>
            }
          </div>
          <div class="mock__toast">{{ labels().detail }}</div>
          <p class="mock__legend">
            <span class="mock__item"><span class="mock__key is-changed"></span>{{ labels().changed }}</span>
            <span class="mock__item"><span class="mock__key is-swap"></span>{{ labels().swap }}</span>
            <span class="mock__item">{{ labels().legend }}</span>
          </p>
        </div>
      </div>
    </div>
  `,
  styleUrl: './shift-mock.css',
})
export class ShiftMock {
  readonly labels = input.required<{ month: string; legend: string; changed: string; swap: string; detail: string }>();

  protected readonly heads = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  // Octubre de 2026 empieza en jueves.
  protected readonly days: Day[] = CODES.map((code, i) => {
    const n = i + 1;
    const dow = (i + 3) % 7; // 0 = lunes
    return {
      n,
      code,
      weekend: dow >= 5,
      holiday: n === 12,
      state: n === 14 ? 'swap' : n === 9 || n === 23 ? 'changed' : undefined,
    };
  });
}
