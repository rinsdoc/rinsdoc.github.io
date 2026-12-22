# Portfolio

Portfolio personal, en español (`/`) e inglés (`/en`). Angular con prerender: el build genera HTML estático.

## Desarrollo

```bash
pnpm install
pnpm start         # http://localhost:4200
pnpm build         # dist/rinsdoc.github.io/browser (incluye 404.html)
pnpm lint          # ESLint, con las reglas de accesibilidad de plantillas
pnpm format        # Prettier (pnpm format:check solo comprueba)
```

## Contenido

Todo el texto está en `src/app/content/content.ts`, con un bloque por idioma. Las capturas van en `public/img/`, en WebP y con al menos 1280 px de ancho: el build genera de cada una las versiones reducidas (`scripts/postbuild.mjs`).

La imagen para compartir (`public/og.png`, 1200×630), `robots.txt` y `sitemap.xml` también están en `public/`.

## Publicación

`.github/workflows/deploy.yml` pasa lint, Prettier y build en cada pull request, y publica en GitHub Pages:

- al subir a `main`;
- el día 1 de cada mes, para que la duración en la empresa y el año del pie no se queden desfasados;
- a mano, desde la pestaña Actions.

En el repositorio: Settings → Pages → Source: **GitHub Actions**.
