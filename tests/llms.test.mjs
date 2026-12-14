import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLlmsTxt } from "../lib/llms.js";

const all = {
  "formation-levels": [{ id: "pos", nome: "Pós-Graduação" }, { id: "grad", nome: "Graduação" }],
  areas: [{ id: "psi", nome: "Psicologia" }],
  statuses: [{ id: "abertas", nome: "Inscrições Abertas" }],
  courses: [
    {
      id: "c1",
      slug: "sexologia",
      titulo: "Sexologia",
      subtitulo: "Amplie sua atuação profissional.",
      nivel_formacao_id: "pos",
      area_id: "psi",
      status_curso_id: "abertas",
      informacoes: { carga_horaria: "360 Horas", duracao: "12 Meses", modalidade: "Online", inicio_previsto: "em 17 de Outubro de 2026" },
    },
    { id: "c2", slug: "oculto", titulo: "Curso despublicado", publicado: false },
    { id: "c3", slug: "x", titulo: "Curso [com] colchetes\nquebrado", nivel_formacao_id: "pos" },
  ],
};

test("segue o formato llms.txt: H1, resumo em citação e seções H2", () => {
  const txt = buildLlmsTxt(all);
  assert.match(txt, /^# .+\n\n> .+/);
  assert.match(txt, /\n## Cursos\n/);
  assert.match(txt, /\n## Catálogo\n/);
  assert.ok(txt.endsWith("\n"));
  assert.doesNotMatch(txt, /\n\n\n/);
});

test("curso publicado vira link absoluto com os fatos principais", () => {
  const txt = buildLlmsTxt(all);
  const line = txt.split("\n").find((l) => l.includes("[Sexologia]"));
  assert.equal(
    line,
    "- [Sexologia](https://ead.faculdadeide.edu.br/pos-graduacao/sexologia): Pós-Graduação, área: Psicologia. 360 Horas, 12 Meses, Online. Início previsto: 17 de Outubro de 2026. Status: Inscrições Abertas. Amplie sua atuação profissional.",
  );
});

test("despublicado fica de fora; título não quebra o Markdown", () => {
  const txt = buildLlmsTxt(all);
  assert.doesNotMatch(txt, /despublicado/);
  assert.match(txt, /- \[Curso com colchetes quebrado\]\(https:\/\/ead\.faculdadeide\.edu\.br\/pos-graduacao\/x\)/);
});

test("catálogo só lista níveis que têm curso", () => {
  const txt = buildLlmsTxt(all);
  assert.match(txt, /\[Pós-Graduação\]\(https:\/\/ead\.faculdadeide\.edu\.br\/paginas-de-cursos\/pos-graduacao\)/);
  assert.doesNotMatch(txt, /paginas-de-cursos\/graduacao\)/);
  assert.match(txt, /\[Todos os cursos\]/);
});
