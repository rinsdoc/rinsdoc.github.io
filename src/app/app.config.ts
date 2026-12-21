import { IMAGE_LOADER, LocationStrategy, TrailingSlashPathLocationStrategy } from '@angular/common';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { imageLoader } from './image-loader';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    // GitHub Pages sirve /en/ (carpeta con index.html) y redirige /en → /en/: el router no debe
    // quitar la barra final, o los enlaces /en/#ancla recargarían la página.
    { provide: LocationStrategy, useClass: TrailingSlashPathLocationStrategy },
    { provide: IMAGE_LOADER, useValue: imageLoader },
    provideClientHydration(),
  ],
};
