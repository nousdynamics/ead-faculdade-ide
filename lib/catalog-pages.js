import { buildCatalogPayload } from "./catalog.js";
import { resolveCatalogPage } from "./catalog-routes.js";
import { renderCatalogPage } from "./render-catalog-page.js";
import { render404Page } from "./site-layout.js";

const PAYLOAD_TIMEOUT_MS = 4000;

/** Dados do catálogo, ou null se o CMS falhar/demorar: aí o navegador busca /api/catalog. */
async function payloadOrNull() {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), PAYLOAD_TIMEOUT_MS);
  });
  try {
    return await Promise.race([buildCatalogPayload(), timeout]);
  } catch (error) {
    console.error("[catalog-page] CMS indisponível, cards via navegador:", error?.message || error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function handleCatalogPageRequest(req, res, filterSlug = "") {
  if (req.method !== "GET") {
    res.status(405).setHeader("Content-Type", "application/json; charset=utf-8");
    return res.end(JSON.stringify({ error: "Método não permitido" }));
  }

  const payload = resolveCatalogPage(filterSlug) ? await payloadOrNull() : null;
  const html = renderCatalogPage(filterSlug, payload);
  if (!html) {
    res.status(404).setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(
      render404Page({
        title: "Página não encontrada — EAD Faculdade IDE",
        heading: "Página não encontrada",
        message: "O catálogo que você procura não existe ou foi movido.",
      }),
    );
  }

  res.status(200).setHeader("Content-Type", "text/html; charset=utf-8");
  // Sem dados, cache curto: a próxima visita já tenta o CMS de novo.
  res.setHeader(
    "Cache-Control",
    payload ? "public, s-maxage=60, stale-while-revalidate=300" : "public, s-maxage=10",
  );
  res.end(html);
}
