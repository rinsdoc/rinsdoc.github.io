import { Routes } from '@angular/router';
import { Aion } from './aion/aion';
import { Home } from './home/home';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  { path: '', component: Home, data: { lang: 'es' } },
  { path: 'en', component: Home, data: { lang: 'en' } },
  { path: 'proyectos/aion', component: Aion, data: { lang: 'es' } },
  { path: 'en/projects/aion', component: Aion, data: { lang: 'en' } },
  { path: '404', component: NotFound },
  { path: '**', component: NotFound },
];
