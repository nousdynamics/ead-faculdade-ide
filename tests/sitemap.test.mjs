import { test } from "node:test";
import assert from "node:assert/strict";
import { renderSitemapXml } from "../lib/sitemap.js";

const levels = [{ id: "pos", nome: "Pós-Graduação" }, { id: "curta", nome: "Curta Duração" }, { id: "grad", nome: "Graduação" }];
const courses = [
  { id: "a", slug: "sexologia", nivel_formacao_id: "pos", atualizado_em: "2026-11-02T10:00:00Z" },
  { id: "b", slug: "oficina", nivel_formacao_id: "curta" },
  { id: "c", slug: "rascunho", nivel_formacao_id: "grad", publicado: false },
];

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

test("catálogo entra; nível sem curso publicado fica de fora", () => {
  const all = locs(renderSitemapXml({ courses, levels }));
  assert.ok(all.includes("https://ead.faculdadeide.edu.br/paginas-de-cursos"));
  assert.ok(all.includes("https://ead.faculdadeide.edu.br/paginas-de-cursos/pos-graduacao"));
  // "Curta duração" (rota) bate com "Curta Duração" (CMS) sem depender de maiúsculas
  assert.ok(all.includes("https://ead.faculdadeide.edu.br/paginas-de-cursos/curta-duracao"));
  assert.ok(!all.includes("https://ead.faculdadeide.edu.br/paginas-de-cursos/graduacao"));
});

test("cursos publicados com lastmod; despublicado fica de fora", () => {
  const xml = renderSitemapXml({ courses, levels });
  assert.match(xml, /<loc>https:\/\/ead\.faculdadeide\.edu\.br\/pos-graduacao\/sexologia<\/loc>\n    <lastmod>2026-11-02<\/lastmod>/);
  assert.doesNotMatch(xml, /rascunho/);
});

test("sem nenhuma URL repetida", () => {
  const all = locs(renderSitemapXml({ courses, levels }));
  assert.equal(new Set(all).size, all.length);
});
