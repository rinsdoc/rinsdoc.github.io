import { ImageLoaderConfig } from '@angular/common';
import { isDevMode } from '@angular/core';

/**
 * img/foto.webp + 384 → img/foto-384w.webp. Las versiones reducidas las genera
 * scripts/postbuild.mjs, así que en desarrollo se sirve siempre la original.
 */
export function imageLoader({ src, width }: ImageLoaderConfig): string {
  return width && !isDevMode() ? src.replace(/\.webp$/, `-${width}w.webp`) : src;
}
