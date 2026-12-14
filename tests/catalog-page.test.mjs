import { test } from "node:test";
import assert from "node:assert/strict";
import { renderCatalogPage } from "../lib/render-catalog-page.js";

const payload = {
  courses: [
    { id: "a", titulo: "Sexologia", url: "/pos-graduacao/sexologia", imagem: "/api/media/a.png", nivel: "Pós-Graduação", area: "Saúde", status: "Inscrições Abertas" },
    { id: "b", titulo: "Pedagogia", url: "/pos-graduacao/pedagogia", imagem: "/api/media/b.png", nivel: "Graduação", area: "Educação", status: "Turma Confirmada" },
    { id: "c", titulo: 'Curso <script>alert(1)</script>', url: '/pos-graduacao/x" onmouseover="y', imagem: "/api/media/c.png", nivel: "Curta duração", area: "Gestão", status: "" },
  ],
  filters: {
    niveis: ["Curta duração", "Graduação", "Pós-Graduação"],
    areas: ["Educação", "Gestão", "Saúde"],
    statuses: ["Inscrições Abertas", "Turma Confirmada"],
  },
};

function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
}

test("slug desconhecido não renderiza", () => {
  assert.equal(renderCatalogPage("nao-existe", payload), null);
});

test("cards vêm no HTML e o grid avisa o JS (data-ssr)", () => {
  const html = renderCatalogPage("", payload);
  assert.match(html, /id="courseGrid"[^>]*data-ssr="true"/);
  assert.equal(html.match(/<article class="course-card"/g).length, 3);
  assert.match(html, /<a href="\/pos-graduacao\/sexologia">Sexologia<\/a>/);
  assert.equal(html.match(/<h1[\s>]/g).length, 1);
});

test("página de nível só lista cursos daquele nível", () => {
  const html = renderCatalogPage("pos-graduacao", payload);
  assert.equal(html.match(/<article class="course-card"/g).length, 1);
  assert.match(html, /Sexologia/);
  assert.doesNotMatch(html, /Pedagogia/);
  // "Curta duração" do CMS bate com o nivelNome sem depender de maiúsculas
  const curta = renderCatalogPage("curta-duracao", payload);
  assert.equal(curta.match(/<article class="course-card"/g).length, 1);
});

test("filtros já vêm preenchidos com as opções da página", () => {
  const html = renderCatalogPage("pos-graduacao", payload);
  assert.match(html, /<option value="Saúde">Saúde<\/option>/);
  assert.doesNotMatch(html, /<option value="Educação">/);
});

test("JSON-LD com ItemList e BreadcrumbList", () => {
  const data = jsonLd(renderCatalogPage("", payload));
  const list = data.find((d) => d["@type"] === "ItemList");
  assert.ok(list, "ItemList");
  assert.equal(list.numberOfItems, 3);
  assert.equal(list.itemListElement[0].position, 1);
  assert.equal(list.itemListElement[0].url, "https://ead.faculdadeide.edu.br/pos-graduacao/sexologia");
  assert.ok(data.find((d) => d["@type"] === "BreadcrumbList"), "BreadcrumbList");
});

test("texto do CMS é escapado", () => {
  const html = renderCatalogPage("", payload);
  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /" onmouseover="/);
});

test("sem dados (CMS fora do ar) cai no carregamento pelo navegador", () => {
  const html = renderCatalogPage("", null);
  assert.ok(html);
  assert.doesNotMatch(html, /data-ssr/);
  assert.doesNotMatch(html, /<article class="course-card"/);
  assert.match(html, /assets\/js\/catalog\.js/);
});

test("menu marca a página atual", () => {
  const html = renderCatalogPage("graduacao", payload);
  assert.match(html, /<a href="\/paginas-de-cursos\/graduacao" aria-current="page">/);
});

test("nível sem cursos: sem filtros, com link para todos e fora do índice", () => {
  const html = renderCatalogPage("graduacao", { courses: payload.courses.filter((c) => c.nivel !== "Graduação") });
  assert.doesNotMatch(html, /<form class="filters"/);
  assert.match(html, /href="\/paginas-de-cursos">Ver todos os cursos/);
  assert.match(html, /<meta name="robots" content="noindex, follow">/);
  assert.match(renderCatalogPage("", payload), /<meta name="robots" content="index, follow/);
});
