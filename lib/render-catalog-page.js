import { CATALOG_PAGES, catalogCanonical, resolveCatalogPage } from "./catalog-routes.js";
import { renderCourseCard } from "./course-card.js";
import {
  escapeHtml,
  renderDocumentHead,
  renderFooter,
  renderGtmBody,
  renderHeader,
  renderSiteLayoutScripts,
} from "./site-layout.js";

const norm = (value) => String(value || "").trim().toLowerCase();
const uniqSorted = (values) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));

function renderOptions(placeholder, values) {
  return [`<option value="">${escapeHtml(placeholder)}</option>`]
    .concat(values.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`))
    .join("");
}

function renderJsonLd(page, courses) {
  const crumbs = [{ name: "Início", url: catalogCanonical("/") }];
  if (page.path !== CATALOG_PAGES.todos.path) {
    crumbs.push({ name: CATALOG_PAGES.todos.menuLabel, url: catalogCanonical(CATALOG_PAGES.todos.path) });
  }
  crumbs.push({ name: page.menuLabel, url: catalogCanonical(page.path) });

  const data = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    },
  ];
  if (courses) {
    data.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: page.heading,
      numberOfItems: courses.length,
      itemListElement: courses.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.titulo,
        url: catalogCanonical(c.url),
      })),
    });
  }
  return data;
}

/**
 * @param {string} filterSlug  "", "todos", "pos-graduacao", "graduacao" ou "curta-duracao"
 * @param {{ courses: object[] } | null} payload  buildCatalogPayload(); null = CMS indisponível,
 *   a página sai sem cards e o catalog.js busca /api/catalog no navegador.
 */
export function renderCatalogPage(filterSlug = "", payload = null) {
  const page = resolveCatalogPage(filterSlug);
  if (!page) return null;

  const canonical = catalogCanonical(page.path);
  const courses = payload?.courses
    ? payload.courses.filter((c) => !page.nivelNome || norm(c.nivel) === norm(page.nivelNome))
    : null;

  const prefilterAttr = page.nivelNome ? ` data-prefilter-nivel="${escapeHtml(page.nivelNome)}"` : "";
  const niveis = courses ? uniqSorted(courses.map((c) => c.nivel)) : [];
  const areas = courses ? uniqSorted(courses.map((c) => c.area)) : [];
  const statuses = courses ? uniqSorted(courses.map((c) => c.status)) : [];

  const breadcrumb = [`<li><a href="/">Início</a></li>`];
  if (page.path !== CATALOG_PAGES.todos.path) {
    breadcrumb.push(`<li><a href="${CATALOG_PAGES.todos.path}">${escapeHtml(CATALOG_PAGES.todos.menuLabel)}</a></li>`);
  }
  breadcrumb.push(`<li aria-current="page">${escapeHtml(page.menuLabel)}</li>`);

  const cards = courses ? courses.map((c) => renderCourseCard(c, { headingLevel: 2 })).join("\n") : "";
  // Nível sem turmas: lista vazia é conteúdo raso, fica fora do índice até ter curso.
  const isEmpty = Boolean(courses) && courses.length === 0;

  return `<!DOCTYPE html>
<html lang="pt-BR" prefix="og: https://ogp.me/ns#">
<head>
  ${renderDocumentHead({
    title: page.title,
    description: page.description,
    canonical,
    ...(isEmpty ? { robots: "noindex, follow" } : {}),
    styles: ["catalog-page.css"],
    jsonLd: renderJsonLd(page, courses),
  })}
</head>
<body class="site-layout catalog-page">
  ${renderGtmBody()}
  ${renderHeader({ base: "/", ctaHref: "/#inscricao", current: page.path })}
  <main id="conteudo">
    <section class="catalog-page__hero" aria-labelledby="catalog-title">
      <div class="container">
        <nav class="breadcrumb breadcrumb--light" aria-label="Você está em"><ol>${breadcrumb.join("")}</ol></nav>
        <h1 class="catalog-page__title" id="catalog-title">${escapeHtml(page.heading)}</h1>
        <p class="catalog-page__lead">${escapeHtml(page.description)}</p>
      </div>
    </section>

    <section class="catalog catalog--page" id="cursos" aria-label="Lista de cursos"${prefilterAttr}>
      <div class="container">
        ${isEmpty ? "" : `<form class="filters" aria-label="Filtrar cursos">
          <div class="field field--nivel">
            <label for="f-nivel">Nível do curso</label>
            <select id="f-nivel">${renderOptions("Todos os níveis", niveis)}</select>
          </div>
          <div class="field">
            <label for="f-area">Área de interesse</label>
            <select id="f-area">${renderOptions("Todas as áreas", areas)}</select>
          </div>
          <div class="field">
            <label for="f-status">Momento do curso</label>
            <select id="f-status">${renderOptions("Todos os status", statuses)}</select>
          </div>
        </form>`}

        <div class="course-grid" id="courseGrid"${courses ? ' data-ssr="true"' : ""}>
          ${cards}
          ${
            isEmpty
              ? `<p class="course-grid__empty">Ainda não há turmas abertas em ${escapeHtml(page.heading)}. <a class="link-arrow" href="${CATALOG_PAGES.todos.path}">Ver todos os cursos</a></p>`
              : `<p class="course-grid__empty" hidden>Nenhum curso encontrado para os filtros selecionados.</p>`
          }
        </div>
      </div>
    </section>
  </main>
  ${renderFooter({ base: "/" })}
  <script src="/assets/js/catalog.js" defer></script>
  <script src="/assets/js/course-filter.js" defer></script>
  ${renderSiteLayoutScripts({ base: "/" })}
</body>
</html>`;
}
