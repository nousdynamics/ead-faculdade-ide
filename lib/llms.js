/**
 * /llms.txt (https://llmstxt.org): resumo do site em Markdown para assistentes de IA.
 * Sai do CMS, então curso novo, despublicado ou com status novo aparece sozinho.
 */
import { readAllCollections } from "./cms.js";
import { courseUrl } from "./catalog.js";
import { CATALOG_PAGES } from "./catalog-routes.js";
import siteConfig from "../data/site.json" with { type: "json" };

const norm = (value) => String(value || "").trim().toLowerCase();
const oneLine = (value) => String(value || "").replace(/\s+/g, " ").trim();
/** Texto do CMS dentro de [..](..) não pode fechar o link. */
const linkText = (value) => oneLine(value).replace(/[[\]]/g, "");

function byId(items) {
  return Object.fromEntries((items || []).map((item) => [item.id, item]));
}

/** "+55-800-081-3256" → "0800 081 3256"; outros formatos passam como vieram. */
function displayPhone(phone) {
  const m = String(phone || "").match(/^\+55-800-(\d{3})-(\d{4})$/);
  return m ? `0800 ${m[1]} ${m[2]}` : String(phone || "");
}

function courseLine(course, { base, levels, areas, statuses }) {
  const info = course.informacoes || {};
  const nivel = levels[course.nivel_formacao_id]?.nome;
  const area = areas[course.area_id]?.nome;
  const status = statuses[course.status_curso_id]?.nome;

  const facts = [info.carga_horaria, info.duracao, info.modalidade].map(oneLine).filter(Boolean);
  const parts = [
    [nivel, area && `área: ${area}`].filter(Boolean).join(", "),
    facts.length ? facts.join(", ") : "",
    info.inicio_previsto ? `Início previsto: ${oneLine(info.inicio_previsto).replace(/^em\s+/i, "")}` : "",
    status ? `Status: ${oneLine(status)}` : "",
    oneLine(course.subtitulo),
  ].filter(Boolean);

  const notes = parts.map((p) => p.replace(/\.$/, "")).join(". ");
  return `- [${linkText(course.titulo)}](${base}${courseUrl(course)})${notes ? `: ${notes}.` : ""}`;
}

/** @param {Record<string, any[]>} all  coleções do CMS (readAllCollections) */
export function buildLlmsTxt(all) {
  const base = siteConfig.url.replace(/\/$/, "");
  const lookups = {
    base,
    levels: byId(all["formation-levels"]),
    areas: byId(all.areas),
    statuses: byId(all.statuses),
  };
  const courses = (all.courses || []).filter((c) => c.publicado !== false && (c.slug || c.id) && c.titulo);
  const levelsWithCourses = new Set(courses.map((c) => norm(lookups.levels[c.nivel_formacao_id]?.nome)));
  const catalogPages = Object.values(CATALOG_PAGES).filter(
    (page) => !page.nivelNome || levelsWithCourses.has(norm(page.nivelNome)),
  );

  const addr = siteConfig.address || {};
  const address = [addr.streetAddress, addr.addressLocality && `${addr.addressLocality}/${addr.addressRegion}`]
    .filter(Boolean)
    .join(" — ");

  const lines = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description} Cursos 100% online da Faculdade IDE, instituição credenciada pelo MEC.`,
    "",
    `- Mantenedora: ${siteConfig.legalName}${siteConfig.taxID ? ` (CNPJ ${siteConfig.taxID})` : ""}`,
    "- Modalidade: EAD, com aulas ao vivo e plataforma interativa",
    `- Site: ${base}/`,
    "",
    "## Cursos",
    "",
    ...(courses.length ? courses.map((c) => courseLine(c, lookups)) : ["- Nenhum curso publicado no momento."]),
    "",
    "## Catálogo",
    "",
    ...catalogPages.map((page) => `- [${page.menuLabel}](${base}${page.path}): ${oneLine(page.description)}`),
    "",
    "## Institucional",
    "",
    `- [Termos de uso](${siteConfig.termsOfUse})`,
    `- [Política de privacidade](${siteConfig.privacyPolicy})`,
    ...(siteConfig.sameAs || []).filter((url) => /faculdadeide\.edu\.br/.test(url)).map((url) => `- [Faculdade IDE](${url})`),
    "",
    "## Contato",
    "",
    siteConfig.telephone ? `- Telefone: ${displayPhone(siteConfig.telephone)}` : "",
    address ? `- Endereço: ${address}` : "",
    "",
    "## Para crawlers",
    "",
    `- Sitemap: ${base}/sitemap.xml`,
    "- A área administrativa (/admin/) não é pública.",
  ];

  return `${lines.filter((line, i, arr) => line !== "" || arr[i - 1] !== "").join("\n").trim()}\n`;
}

export async function handleLlmsRequest(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405);
    return res.end();
  }

  const body = buildLlmsTxt(await readAllCollections());
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
  res.status(200);
  return res.end(req.method === "HEAD" ? undefined : body);
}
