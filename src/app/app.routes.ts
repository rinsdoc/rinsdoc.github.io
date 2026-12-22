import { Routes } from '@angular/router';

// Cada página va en su propio fichero, para no descargar el código de las demás.
const home = () => import('./home/home').then((m) => m.Home);
const aion = () => import('./aion/aion').then((m) => m.Aion);
const notFound = () => import('./not-found/not-found').then((m) => m.NotFound);

export const routes: Routes = [
  { path: '', loadComponent: home, data: { lang: 'es' } },
  { path: 'en', loadComponent: home, data: { lang: 'en' } },
  { path: 'proyectos/aion', loadComponent: aion, data: { lang: 'es' } },
  { path: 'en/projects/aion', loadComponent: aion, data: { lang: 'en' } },
  { path: '404', loadComponent: notFound },
  { path: '**', loadComponent: notFound },
];
