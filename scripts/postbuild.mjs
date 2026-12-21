import { copyFileSync, existsSync, globSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const out = 'dist/rinsdoc.github.io/browser';

// GitHub Pages sirve /404.html para cualquier ruta que no exista.
// Angular prerenderiza la página en /404/index.html: la copiamos donde la busca Pages.
copyFileSync(`${out}/404/index.html`, `${out}/404.html`);
console.log('404.html listo');

// Versiones reducidas de cada imagen (ver src/app/image-loader.ts). Las plantillas eligen
// entre estos anchos con ngSrcset; nunca se amplía por encima del original.
const WIDTHS = [192, 384, 512, 640, 1024, 1280];
const images = globSync(`${out}/img/**/*.webp`).filter((f) => !/-\d+w\.webp$/.test(f));
let count = 0;
for (const file of images) {
  const { width: original } = await sharp(file).metadata();
  for (const width of WIDTHS.filter((w) => w <= original)) {
    const target = file.replace(/\.webp$/, `-${width}w.webp`);
    if (width === original) copyFileSync(file, target);
    else await sharp(file).resize(width).webp({ quality: 82, effort: 5 }).toFile(target);
    count++;
  }
}
console.log(`${count} versiones de ${images.length} imágenes`);

// Una plantilla que pida un ancho que no existe daría un 404 en silencio: mejor que falle el build.
const missing = new Set();
for (const page of globSync(`${out}/**/*.html`)) {
  for (const [url] of readFileSync(page, 'utf8').matchAll(/img\/[\w/-]+\.webp/g)) {
    if (!existsSync(`${out}/${url}`)) missing.add(url);
  }
}
if (missing.size) throw new Error(`Faltan imágenes: ${[...missing].join(', ')}`);
