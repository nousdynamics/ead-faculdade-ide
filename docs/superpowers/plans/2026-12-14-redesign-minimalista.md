# Redesign minimalista (mesma cara, mais organizada) — plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** site público mais rápido, responsivo, seguro e organizado (grade de 8px, fontes pequenas, minimalismo), com SEO/AEO/GEO revisados, sem mudar a identidade.

**Architecture:** HTML/CSS/JS puro, sem build. Páginas dinâmicas em `lib/` servem Vercel (`api/handler.js`) e Worker Cloudflare (`cloudflare/worker`). Tokens novos em `assets/css/tokens.css`; tipografia/espaçamento do site público escopados em `.site-layout` para não mexer no admin.

**Tech Stack:** Node 20+ (ESM), `node:test`, Gotham woff2, RD Station Forms, GTM.

**Spec:** pedido do usuário em 2026-12-14 (opção 1: "mesma cara, mais organizada"). Decisões abaixo são a spec.

## Global Constraints

- Identidade mantida: navy `#2B325C`, teal `#13A6B4`, Gotham, logo, ordem das seções, textos.
- Espaçamento só em múltiplos de 8px: 8, 16, 24, 32, 40, 48, 64, 80, 96.
- Tipografia: 12/16, 14/24 (corpo), 16/24, 20/24 (h3), 24/32 (h2), 32/40 (h1 desktop; 24/32 mobile).
- Inputs com 16px no mobile (iOS não dá zoom).
- Botões: altura 32 / 40 / 48; padding horizontal 16 / 24 / 32; raio 8.
- Container 1200px; padding lateral 16 (mobile) / 24 (tablet) / 32 (desktop). Seção: 48 / 56→64 / 64.
- Imagens sempre com `width`/`height` ou `aspect-ratio`; capa de curso 1200×630.
- Texto teal sobre branco usa `--color-accent-text` (#0b7e8a, 4.8:1).
- Admin fora do escopo: nada de mudança visual em `/admin`.
- Não fazer push em `clone-fiel`/`main` (push = deploy de produção na Vercel). Trabalho na branch `redesign-minimalista`.
- Dados de contato (NAP) não são alterados sem confirmação do usuário; só centralizados.

## Review Focus

- Curso sem vídeo, sem coordenador, sem professores, sem FAQ ou sem investimento: seção some, sem buraco nem título órfão.
- CMS fora do ar: catálogo SSR cai para o grid via JS (sem 500), curso continua 503.
- Valor com "R$" duplicado no CMS ("R$ R$ 333,33") aparece como "R$ 333,33".
- Texto do CMS com aspas/`<` em título, URL de capa ou bio não quebra o HTML.
- Mobile 360px: nada estoura na horizontal (header, infobar, preço, cards).

---

### Task 1: Ambiente local com dados reais
**Files:** `scripts/load-env.mjs`, `lib/cms.js`, `lib/media-files.js`, `scripts/dev-from-backup.mjs` (novo), `.gitignore`, `package.json`
- [ ] `load-env` não sobrescreve variável já definida no shell.
- [ ] `CMS_LOCAL_DIR` (padrão `data/cms`) e `MEDIA_LOCAL_DIR` (padrão cwd) nos leitores locais.
- [ ] `node scripts/dev-from-backup.mjs <backup>` extrai `tables/cms_collections.json` para `.dev-data/cms/`.
- [ ] `npm test` → `node --test tests/`.
- [ ] Verificar: `/pos-graduacao/sexologia` local responde 200.

### Task 2: Fundação (tokens, base, componentes)
**Files:** `assets/css/tokens.css`, `assets/css/base.css`, `assets/css/components.css`, `assets/css/responsive.css`, `lib/site-layout.js`, `index.html`, `scripts/generate-legal-pages.mjs`
- [ ] Tokens: `--space-1..12`, `--fs-*`/`--lh-*`, `--btn-h-*`, `--radius-*` (8/16/24), `--container-max: 1200px`, `--header-h` 72/64, `--color-accent-text`.
- [ ] Fontes só woff2 (sem TTF).
- [ ] Header, nav mobile, footer, botões e campos na grade de 8.
- [ ] Footer: endereço/telefone vindos de uma fonte só (sem mudar valores).

### Task 3: Home
**Files:** `index.html`, `assets/css/home.css`, `assets/css/rd-form.css`, `assets/css/responsive.css`
- [ ] `h1` descritivo e pequeno (eyebrow) acima do título do formulário, que vira `h2`.
- [ ] Benefícios, catálogo, depoimentos, newsletter e footer na grade de 8; seções sem vãos grandes.
- [ ] Imagem do newsletter com dimensões; sem imagem quebrada.

### Task 4: Página de curso sem Elementor
**Files:** `lib/render-course-page.js`, `assets/css/course.css` (novo, substitui `elementor/*`, `course-*.css`, `rd-form-course.css` na página), `assets/js/course-page.js`, `tests/course-page.test.mjs`
- [ ] Teste: HTML tem exatamente um `<h1>` com o título; nenhum `elementor`; JSON-LD parseia; breadcrumb visível; "R$ R$" vira "R$".
- [ ] Teste: curso sem módulos/professores/faq/investimento não renderiza as seções.
- [ ] Teste: título com `"<` é escapado em atributos e texto.
- [ ] Markup semântico BEM (`.course-hero`, `.course-infobar`, `.course-about`, `.course-modules`, `.course-guide`, `.course-audience`, `.course-profs`, `.course-investment`, `.course-faq`, `.course-related`).
- [ ] Capa como `<img fetchpriority="high">` 1200×630 (não `background-image`).
- [ ] JS: carrosséis de professores/coordenadores e flip usando as classes novas.

### Task 5: Catálogo com cards no HTML
**Files:** `lib/render-catalog-page.js`, `lib/catalog-pages.js`, `assets/css/catalog-page.css`, `assets/js/catalog.js`, `assets/js/course-filter.js`, `tests/catalog-page.test.mjs`
- [ ] Teste: com payload, HTML traz os `<article class="course-card">` com link e `ItemList` JSON-LD.
- [ ] Sem payload (CMS fora): página 200 com grid vazio e `catalog.js` busca via API.
- [ ] `catalog.js` não refaz os cards quando já vieram do servidor (`data-ssr`).

### Task 6: SEO, AEO, GEO
**Files:** `lib/sitemap.js`, `lib/llms.js` (novo), `lib/router.js`, `vercel.json`, `cloudflare/cloudflare.config.ts`, `cloudflare/worker/index.js`, `robots.txt`, `llms.txt`, `.vercelignore`
- [ ] Sitemap inclui as 3 páginas de catálogo por nível.
- [ ] `/llms.txt` dinâmico: instituição, páginas, cursos com resumo e link (fallback estático se CMS falhar).
- [ ] `robots.txt`: libera `/api/media/` (imagens indexáveis) e cita crawlers de IA.
- [ ] Teste de `buildLlmsTxt` com fixture.

### Task 7: Segurança
**Files:** `vercel.json`, `cloudflare/worker/index.js`
- [ ] HSTS, CSP não-bloqueante (`base-uri 'self'; object-src 'none'; frame-ancestors 'self'; upgrade-insecure-requests`), COOP `same-origin-allow-popups`, Permissions-Policy ampliada — iguais nas duas plataformas.

### Task 8: Verificação
- [ ] `npm test` verde.
- [ ] Prints 360 / 768 / 1440 de home, catálogo, curso, legal, 404; sem overflow horizontal.
- [ ] Lighthouse mobile (acessibilidade, boas práticas, SEO) na página de curso local.
- [ ] Revisão do branch por subagente.
