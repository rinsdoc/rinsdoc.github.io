# Portfolio

Portfolio personal, en español (`/`) e inglés (`/en`). Angular con prerender: el build genera HTML estático.

## Desarrollo

```bash
pnpm install
pnpm start      # http://localhost:4200
pnpm build      # dist/rinsdoc.github.io/browser
```

## Contenido

Todo el texto está en `src/app/content/content.ts`, con un bloque por idioma. Las capturas van en `public/img/`.

## Publicación

Al subir a `main`, `.github/workflows/deploy.yml` compila y publica en GitHub Pages.
En el repositorio: Settings → Pages → Source: **GitHub Actions**.
