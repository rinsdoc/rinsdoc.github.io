import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'en', renderMode: RenderMode.Prerender },
  { path: 'proyectos/aion', renderMode: RenderMode.Prerender },
  { path: 'en/projects/aion', renderMode: RenderMode.Prerender },
  // Se copia a 404.html al acabar el build (ver scripts/postbuild.mjs).
  { path: '404', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
