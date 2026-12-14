import { readCollection } from "./cms.js";
import { courseUrl } from "./catalog.js";
import { CATALOG_PAGES } from "./catalog-routes.js";
import siteConfig from "../data/site.json" with { type: "json" };

const STATIC_PAGES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/termos-de-uso", changefreq: "yearly", priority: "0.3" },
  { path: "/politica-de-privacidade", changefreq: "yearly", priority: "0.3" },
];

const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[ch]);

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return [
    "  <url>",
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${lastmod}</lastmod>` : "",
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

const norm = (value) => String(value || "").trim().toLowerCase();

/**
 * @param {{ courses?: object[], levels?: {id: string, nome: string}[] }} data  coleções do CMS
 */
export function renderSitemapXml({ courses = [], levels = [] } = {}) {
  const base = siteConfig.url.replace(/\/$/, "");
  const published = courses.filter((course) => course.publicado !== false && (course.slug || course.id));

  // Página de nível sem curso fica noindex (render-catalog-page), então fora do sitemap.
  const levelName = Object.fromEntries(levels.map((l) => [l.id, norm(l.nome)]));
  const levelsWithCourses = new Set(published.map((c) => levelName[c.nivel_formacao_id]).filter(Boolean));
  const catalogPages = Object.values(CATALOG_PAGES)
    .filter((page) => !page.nivelNome || levelsWithCourses.has(norm(page.nivelNome)))
    .map((page) => ({ path: page.path, changefreq: "weekly", priority: page.nivelNome ? "0.7" : "0.8" }));

  const entries = [
    ...[...STATIC_PAGES.slice(0, 1), ...catalogPages, ...STATIC_PAGES.slice(1)].map((page) => ({
      ...page,
      loc: `${base}${page.path === "/" ? "/" : page.path}`,
    })),
    ...published
      .map((course) => ({
        loc: `${base}${courseUrl(course)}`,
        lastmod: /^\d{4}-\d{2}-\d{2}/.test(course.atualizado_em || "") ? course.atualizado_em.slice(0, 10) : "",
        changefreq: "weekly",
        priority: "0.9",
      })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(urlEntry).join("\n")}
</urlset>
`;
}

/** Sitemap a partir do CMS: cursos novos ou despublicados no admin entram ou saem sozinhos. */
export async function buildSitemapXml() {
  const [courses, levels] = await Promise.all([readCollection("courses"), readCollection("formation-levels")]);
  return renderSitemapXml({ courses: courses || [], levels: levels || [] });
}

export async function handleSitemapRequest(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405);
    return res.end();
  }

  const xml = await buildSitemapXml();
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
  res.status(200);
  return res.end(req.method === "HEAD" ? undefined : xml);
}
