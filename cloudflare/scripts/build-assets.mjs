#!/usr/bin/env node
/**
 * Monta cloudflare/build/public, a pasta de assets estáticos do Worker.
 * É lista de inclusão de propósito: a raiz do repositório tem .env, backups e scripts.
 */
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cloudflareHeadersFile } from "../../lib/security-headers.js";

const CLOUDFLARE_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_ROOT = join(CLOUDFLARE_DIR, "..");
const OUT = join(CLOUDFLARE_DIR, "build", "public");
const INCLUDE = [
  "index.html",
  "404.html",
  "robots.txt",
  // sitemap.xml e llms.txt são gerados pela API a partir do CMS
  "admin",
  "assets",
  "politica-de-privacidade",
  "termos-de-uso",
];


await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const entry of INCLUDE) {
  await cp(join(REPO_ROOT, entry), join(OUT, entry), { recursive: true });
}

// Só vale para assets; as respostas do Worker recebem os headers em worker/index.js.
await writeFile(join(OUT, "_headers"), cloudflareHeadersFile({ previewHost: "ead-faculdade-ide.nathalia-25e.workers.dev" }));
console.log(`assets em ${OUT}`);
