/**
 * Prepara dados reais para o servidor local a partir de um backup do Cloudflare.
 *
 *   node scripts/dev-from-backup.mjs backups/cloudflare-2026-11-05
 *
 * Extrai tables/cms_collections.json para .dev-data/cms/<coleção>.json (fora do Git)
 * e imprime o comando para subir o servidor lendo essa cópia e a mídia do backup.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { COLLECTIONS } from "../lib/cms.js";

const backupDir = process.argv[2];
if (!backupDir) {
  console.error("Uso: node scripts/dev-from-backup.mjs <pasta-do-backup>");
  process.exit(1);
}

const table = JSON.parse(await readFile(join(backupDir, "tables", "cms_collections.json"), "utf8"));
const rows = Array.isArray(table) ? table : table.rows || [];
const outDir = resolve(".dev-data", "cms");
await mkdir(outDir, { recursive: true });

let written = 0;
for (const row of rows) {
  const file = COLLECTIONS[row.name];
  if (!file) continue;
  const data = typeof row.data === "string" ? JSON.parse(row.data) : row.data;
  await writeFile(join(outDir, file), JSON.stringify(data, null, 2), "utf8");
  written += 1;
}

console.log(`${written} coleções em ${outDir}`);
console.log("\nSuba o servidor com:");
console.log(
  `  STORAGE_PROVIDER=local CMS_LOCAL_DIR="${outDir}" MEDIA_LOCAL_DIR="${resolve(backupDir, "media")}" npm run dev`,
);
