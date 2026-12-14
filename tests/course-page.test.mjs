import { test } from "node:test";
import assert from "node:assert/strict";
import { renderCoursePage } from "../lib/render-course-page.js";

const ctx = {
  courses: [],
  professors: [{ id: "p1", nome: "Dra. Ana", foto: "/assets/img/a.jpg", descricao: "Bio da Ana" }],
  coordination: [{ id: "c1", nome: "Me. João", foto: "/assets/img/j.jpg", mini_curriculo: ["Mestre em X"] }],
  testimonials: [],
  testimonialTemplates: [],
  statuses: [{ id: "inscricoes-abertas", nome: "Inscrições Abertas" }],
};

const fullCourse = {
  id: "sexologia",
  slug: "sexologia",
  titulo: "Sexologia",
  subtitulo: "Amplie sua atuação profissional.",
  imagem_capa: "/assets/img/capa.jpg",
  status_curso_id: "inscricoes-abertas",
  nivel_formacao_id: "pos-graduacao",
  informacoes: { carga_horaria: "360 horas", duracao: "12 meses", modalidade: "100% EAD", inicio_previsto: "17 de outubro de 2026", aulas: "Aula ao vivo" },
  hero: { link_botao: "https://exemplo.com/inscricao", texto_botao: "Inscreva-se" },
  coordenacao_ids: ["c1"],
  professor_ids: ["p1"],
  modulos: [{ titulo: "Módulos", itens: ["História da Sexualidade", "Ética"] }],
  publico_alvo: [{ texto: "Atua na área da saúde" }],
  investimento: {
    beneficios: ["Certificado de 360h"],
    oferta_valor: "24x de R$ R$ 333,33",
    taxa_inscricao: "Taxa de inscrição R$ 197,00",
  },
  faq: [{ pergunta: "Como funcionam as aulas?", resposta: "Ao vivo, com gravação." }],
  seo: { title: "Sexologia | Pós-Graduação EAD — Faculdade IDE", description: "Pós em Sexologia EAD." },
};

const bareCourse = {
  id: "minimo",
  slug: "minimo",
  titulo: "Curso Mínimo",
  imagem_capa: "/assets/img/capa.jpg",
  nivel_formacao_id: "pos-graduacao",
};

const render = (course) => renderCoursePage(course, { ...ctx, courses: [course] });

test("tem exatamente um h1, com o nome do curso", () => {
  const html = render(fullCourse);
  const h1s = html.match(/<h1[\s>][\s\S]*?<\/h1>/g) || [];
  assert.equal(h1s.length, 1);
  assert.match(h1s[0], /Sexologia/);
});

test("não usa mais marcação nem CSS do Elementor", () => {
  const html = render(fullCourse);
  assert.doesNotMatch(html, /elementor|e-con|jet-listing/i);
});

test("JSON-LD é válido e descreve o curso", () => {
  const html = render(fullCourse);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  assert.ok(blocks.length >= 1);
  const graph = blocks.flatMap((b) => b["@graph"] || [b]);
  const course = graph.find((n) => n["@type"] === "Course");
  assert.equal(course.name, "Sexologia");
  assert.equal(course.hasCourseInstance.courseMode, "online");
  assert.ok(graph.some((n) => n["@type"] === "BreadcrumbList"));
  assert.ok(graph.some((n) => n["@type"] === "FAQPage"));
});

test("breadcrumb visível", () => {
  const html = render(fullCourse);
  assert.match(html, /<nav class="breadcrumb" aria-label="[^"]+">/);
});

test("capa é <img> prioritária de 1200x630, não fundo CSS", () => {
  const html = render(fullCourse);
  assert.match(html, /<img[^>]*class="course-hero__img"[^>]*fetchpriority="high"/);
  assert.match(html, /<img[^>]*class="course-hero__img"[^>]*width="1200"[^>]*height="630"/);
  assert.doesNotMatch(html, /background-image:url\('[^']*capa\.jpg/);
});

test('"R$ R$" duplicado do CMS vira um "R$" só', () => {
  const html = render(fullCourse);
  assert.doesNotMatch(html, /R\$\s*R\$/);
  assert.match(html, /R\$ 333,33/);
});

test("seções sem conteúdo não aparecem", () => {
  const html = render(bareCourse);
  for (const title of ["O que você vai aprender", "Perguntas frequentes", "Conheça os professores", "Esse curso é para quem", "Com esse investimento"]) {
    assert.ok(!html.includes(title), `não devia ter "${title}"`);
  }
  assert.match(html, /<h1[\s>]/);
});

test("texto do CMS é escapado em texto e atributos", () => {
  const html = render({ ...fullCourse, titulo: 'Curso "X" <b>Y</b>', imagem_capa: "/a.jpg\" onerror=\"alert(1)" });
  assert.doesNotMatch(html, /<b>Y<\/b>/);
  assert.doesNotMatch(html, /onerror="alert/);
  assert.match(html, /Curso &quot;X&quot; &lt;b&gt;Y&lt;\/b&gt;/);
});

test("link do CMS com javascript: não vira href", async () => {
  const { safeHref } = await import("../lib/site-layout.js");
  assert.equal(safeHref("javascript:alert(1)", "#x"), "#x");
  assert.equal(safeHref(" JaVaScRiPt:alert(1)", "#x"), "#x");
  assert.equal(safeHref("data:text/html,oi", "#x"), "#x");
  assert.equal(safeHref("https://inscricao.faculdadeide.edu.br/?a=1&b=2"), "https://inscricao.faculdadeide.edu.br/?a=1&b=2");
  assert.equal(safeHref("/paginas-de-cursos"), "/paginas-de-cursos");
  assert.equal(safeHref("#investimento"), "#investimento");
  assert.equal(safeHref("", "#y"), "#y");
});
