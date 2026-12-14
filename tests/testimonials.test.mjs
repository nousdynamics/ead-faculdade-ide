import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTestimonialVars } from "../lib/testimonial-templates.js";

const evil = 'https://x.test/a.png" onerror="alert(1)';

test("URLs de mídia do depoimento não fecham o atributo (XSS pelo CMS)", () => {
  const vars = buildTestimonialVars(
    {
      nome: "Ana",
      foto: evil,
      imagem: evil,
      video_url: 'https://x.test/v.mp4?a="><script>alert(1)</script>',
      video_thumb: evil,
    },
    "/",
  );
  const html = [vars.bloco_foto, vars.bloco_imagem, vars.bloco_video, vars.foto, vars.imagem, vars.thumbnail].join("\n");
  assert.doesNotMatch(html, /" onerror="/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(vars.bloco_foto, /src="https:\/\/x\.test\/a\.png&quot; onerror=&quot;alert\(1\)"/);
});
