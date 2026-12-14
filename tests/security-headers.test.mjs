import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECURITY_HEADERS, cloudflareHeadersFile } from "../lib/security-headers.js";

test("vercel.json aplica os mesmos headers do Worker em todas as rotas", () => {
  const vercel = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const all = vercel.headers.find((h) => h.source === "/(.*)");
  assert.ok(all, 'bloco "/(.*)" no vercel.json');
  assert.deepEqual(Object.fromEntries(all.headers.map((h) => [h.key, h.value])), SECURITY_HEADERS);
});

test("_headers do Cloudflare leva todos os headers para /*", () => {
  const file = cloudflareHeadersFile({ previewHost: "x.workers.dev" });
  const block = file.split("\n/*\n")[1];
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    assert.ok(block.includes(`  ${name}: ${value}\n`), name);
  }
  assert.match(file, /https:\/\/x\.workers\.dev\/\*\n {2}X-Robots-Tag: noindex/);
});

test("CSP não restringe scripts (GTM, RD Station e YouTube seguem funcionando)", () => {
  const csp = SECURITY_HEADERS["Content-Security-Policy"];
  assert.doesNotMatch(csp, /script-src|default-src/);
  assert.match(csp, /frame-ancestors 'self'/);
  assert.match(csp, /object-src 'none'/);
});
