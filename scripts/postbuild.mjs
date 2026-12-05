// GitHub Pages sirve /404.html para cualquier ruta que no exista.
// Angular prerenderiza la página en /404/index.html: la copiamos donde la busca Pages.
import { copyFileSync } from 'node:fs';

const out = 'dist/rinsdoc.github.io/browser';
copyFileSync(`${out}/404/index.html`, `${out}/404.html`);
console.log('404.html listo');
