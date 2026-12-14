/**
 * Gera variantes menores (WebP) das imagens fixas do site, para srcset e preload.
 * Usa o sharp instalado em cloudflare/node_modules (npm install dentro de cloudflare/).
 *
 *   node scripts/optimize-images.mjs
 *
 * Idempotente: sobrescreve as variantes. Os originais não são alterados.
 */
import { createRequire } from "node:module";
import { join } from "node:path";
import { stat } from "node:fs/promises";

const require = createRequire(join(process.cwd(), "cloudflare", "package.json"));
const sharp = require("sharp");

const IMG = join(process.cwd(), "assets", "img");

// [origem, largura, sufixo, qualidade]
const VARIANTS = [
  ["hero-banner-desktop-v3.webp", 1440, "1440", 74],
  ["hero-banner-mobile-v3.webp", 720, "720", 72],
  ["Novidades-1.webp", 640, "640", 74],
  ["IMG-GUIA-DO-CURSO-01.webp", 480, "480", 74],
  ["IMG-GUIA-DO-CURSO-01.webp", 960, "960", 72],
  // Slides do banner do catálogo ficam sob um véu branco de 96%: qualidade baixa basta.
  ["Tomografia-Computadorizada-e-Ressonancia-Magnetica-01.webp", 960, "960", 50],
  ["MBA-Gestao-da-Informatica-em-Saude-01.webp", 960, "960", 50],
  ["ENSINO-DO-BALE-CLASSICO-01.webp", 960, "960", 50],
];

for (const [file, width, suffix, quality] of VARIANTS) {
  const src = join(IMG, file);
  const out = join(IMG, file.replace(/\.webp$/, `-${suffix}.webp`));
  await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality, effort: 6 }).toFile(out);
  const [a, b] = await Promise.all([stat(src), stat(out)]);
  console.log(`${file} → ${width}px: ${Math.round(a.size / 1024)}KB → ${Math.round(b.size / 1024)}KB`);
}
