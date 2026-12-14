/**
 * Header, footer e páginas de erro compartilhados entre home, cursos e 404.
 */
import { CATALOG_PAGES } from "./catalog-routes.js";
import { renderFooterSocialLinks } from "./social-icons.js";

const SITE_URL = "https://ead.faculdadeide.edu.br";
const GTM_ID = "GTM-WCSJXXTX";

export function renderGtmHead() {
  // Preconnect + preload garantem que o gtm.js baixa com prioridade alta,
  // sem atrasar o disparo das tags (conexão já aberta quando o snippet roda).
  return `<link rel="preconnect" href="https://www.googletagmanager.com">
<link rel="dns-prefetch" href="//www.googletagmanager.com">
<link rel="preload" href="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}" as="script" fetchpriority="high">
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');</script>
<!-- End Google Tag Manager -->`;
}

export function renderGtmBody() {
  return `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;
}

function navLink(page, current) {
  const attr = current === page.path ? ' aria-current="page"' : "";
  return `<a href="${page.path}"${attr}>${page.menuLabel}</a>`;
}

/** `current`: caminho da página de catálogo ativa, para marcar o item do menu. */
export function renderHeader({ base = "", ctaHref = "#inscricao", current = "" } = {}) {
  return `<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header" id="topo">
    <div class="container site-header__inner">
      <a class="site-header__logo" href="/" aria-label="Faculdade IDE EAD — início">
        <img src="${base}assets/img/LOGO-IDE-ONLINE-02.svg" width="96" height="37" alt="Faculdade IDE EAD">
      </a>
      <button
        type="button"
        class="site-nav__toggle"
        aria-expanded="false"
        aria-controls="site-nav-panel"
      >
        <span class="sr-only">Abrir menu</span>
        <span class="site-nav__toggle-bars" aria-hidden="true"></span>
      </button>
      <div class="site-nav" id="site-nav-panel">
        <nav class="site-nav__menu" aria-label="Menu principal">
          ${navLink(CATALOG_PAGES["pos-graduacao"], current)}
          <span class="site-nav__divider" aria-hidden="true"></span>
          ${navLink(CATALOG_PAGES.graduacao, current)}
          <span class="site-nav__divider" aria-hidden="true"></span>
          ${navLink(CATALOG_PAGES["curta-duracao"], current)}
          <span class="site-nav__divider" aria-hidden="true"></span>
          ${navLink(CATALOG_PAGES.todos, current)}
        </nav>
        <div class="site-nav__actions">
          <a class="site-header__cta" href="${escapeHtml(safeHref(ctaHref, "#inscricao"))}">inscreva-se</a>
        </div>
      </div>
    </div>
  </header>`;
}

export function renderFooter({ base = "" } = {}) {
  const waUrl = "https://wa.me/5571991082998";

  return `<footer class="site-footer">
    <div class="container site-footer__grid">
      <div class="site-footer__col">
        <div class="site-footer__brand">
          <img class="site-footer__logo" src="${base}assets/img/LOGO-IDE-ONLINE-02.svg" width="88" height="34" alt="Faculdade IDE EAD" loading="lazy">
          <a class="site-footer__emec-logo" href="https://emec.mec.gov.br/" target="_blank" rel="noopener noreferrer">
            <img src="${base}assets/img/e-mec.webp" alt="e-MEC — consulte o cadastro da instituição no Sistema e-MEC" width="104" height="30" loading="lazy">
          </a>
        </div>
        <div class="site-footer__block">
          <h2>Políticas</h2>
          <ul>
            <li><a href="/termos-de-uso">Termos de uso</a></li>
            <li><a href="/politica-de-privacidade">Política de privacidade</a></li>
          </ul>
        </div>
      </div>
      <div class="site-footer__col site-footer__col--stack-sm">
        <div class="site-footer__block">
          <h2>Institucional</h2>
          <ul>
            <li><a href="https://www.faculdadeide.edu.br/quem-somos" target="_blank" rel="noopener noreferrer">Quem somos</a></li>
            <li><a href="https://www.faculdadeide.edu.br/biblioteca" target="_blank" rel="noopener noreferrer">Biblioteca</a></li>
          </ul>
        </div>
        <div class="site-footer__block">
          <ul>
            <li><a href="${waUrl}" target="_blank" rel="noopener noreferrer">Fale conosco</a></li>
          </ul>
        </div>
      </div>
      <div class="site-footer__col">
        <div class="site-footer__block">
          <h2>Nossos escritórios</h2>
          <address>Sede: Av. Antônio de Goes, 742<br>Recife/PE</address>
        </div>
        <div class="site-footer__block">
          <h2>Contatos</h2>
          <p><a href="${waUrl}" target="_blank" rel="noopener noreferrer">WhatsApp: (81) 99108-2998</a></p>
        </div>
        <div class="site-footer__block">
          <h2>Redes sociais</h2>
          ${renderFooterSocialLinks()}
        </div>
      </div>
    </div>
    <div class="site-footer__rule" aria-hidden="true"></div>
    <div class="container site-footer__bottom">
      <p>© Faculdade IDE | Mude O Seu Mundo! <span data-footer-year>${new Date().getFullYear()}</span> • Todos os direitos reservados<br>CNPJ: 08.469.669/0001-39 — Instituto de Desenvolvimento Educacional</p>
      <script>(function(){var y=document.querySelector("[data-footer-year]");if(y)y.textContent=String(new Date().getFullYear());})();</script>
      <a class="dev-by" href="https://wa.me/5571991065853?text=Eu%20quero%20um%20site%20para%20minha%20empresa!" target="_blank" rel="noopener noreferrer">Desenvolvido por: <img src="${base}assets/img/Nous-Dynamics-Favicon-01.svg" width="32" height="32" alt="Nous Dynamics" loading="lazy"></a>
    </div>
  </footer>`;
}

export function renderSiteMotionStyles({ base = "" } = {}) {
  return `<link rel="stylesheet" href="${base}assets/css/motion.css">`;
}

export function renderSiteLayoutScripts({ base = "" } = {}) {
  return `<script src="${base}assets/js/site-header-offset.js" defer></script>
  <script src="${base}assets/js/site-nav.js" defer></script>
  <script src="${base}assets/js/site-smooth-scroll.js" defer></script>
  <script src="${base}assets/js/motion.js" defer></script>
  <script src="${base}assets/js/tracking.js" defer></script>`;
}

/**
 * Link vindo do CMS: só http(s), mailto, tel e caminhos relativos/âncoras.
 * Qualquer outro esquema (javascript:, data:...) vira o fallback.
 */
export function safeHref(value, fallback = "#") {
  const href = String(value ?? "").trim();
  if (!href) return fallback;
  if (/^(https?:|mailto:|tel:)/i.test(href) || /^[/#?.]/.test(href)) return href;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return fallback;
  return href;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** JSON-LD seguro dentro de <script>: "</script>" no texto do CMS não fecha a tag. */
export function jsonLdScript(data) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

export const ROBOTS_INDEX = "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/img/Tomografia-Computadorizada-e-Ressonancia-Magnetica-01.webp`;
const SITE_NAME = "Faculdade IDE EAD";

/**
 * <head> completo das páginas públicas, na ordem que o navegador prefere:
 * charset e viewport primeiro, depois SEO, fontes/LCP, CSS, GTM e JSON-LD.
 * `styles`: CSS da página, depois de tokens/base/components/motion.
 * `extra`: tags avulsas da página (preconnect de terceiros etc.).
 */
export function renderDocumentHead({
  title,
  description = "",
  canonical = "",
  image = DEFAULT_OG_IMAGE,
  imageAlt = "",
  type = "website",
  robots = ROBOTS_INDEX,
  styles = [],
  preloadImage = "",
  jsonLd = [],
  base = "/",
  extra = "",
}) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const css = ["tokens.css", "base.css", "components.css", "motion.css", ...styles]
    .map((file) => `<link rel="stylesheet" href="${base}assets/css/${file}">`)
    .join("\n  ");

  return `<meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t}</title>
  ${d ? `<meta name="description" content="${d}">` : ""}
  <meta name="robots" content="${escapeHtml(robots)}">
  ${canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}">` : ""}
  <meta name="theme-color" content="#2B325C">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:type" content="${escapeHtml(type)}">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="og:title" content="${t}">
  ${d ? `<meta property="og:description" content="${d}">` : ""}
  ${canonical ? `<meta property="og:url" content="${escapeHtml(canonical)}">` : ""}
  ${image ? `<meta property="og:image" content="${escapeHtml(image)}">` : ""}
  ${image && imageAlt ? `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">` : ""}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${t}">
  ${d ? `<meta name="twitter:description" content="${d}">` : ""}
  ${image ? `<meta name="twitter:image" content="${escapeHtml(image)}">` : ""}
  <link rel="icon" href="${base}assets/img/FAV-ICON-3.svg" type="image/svg+xml">
  <link rel="preload" as="font" type="font/woff2" href="${base}assets/fonts/Gotham-Book.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="${base}assets/fonts/Gotham-Medium.woff2" crossorigin>
  ${preloadImage ? `<link rel="preload" as="image" href="${escapeHtml(preloadImage)}" fetchpriority="high">` : ""}
  ${css}
  ${extra}
  ${renderGtmHead()}
  ${(Array.isArray(jsonLd) ? jsonLd : [jsonLd]).filter(Boolean).map(jsonLdScript).join("\n  ")}`
    .replace(/\n\s*\n/g, "\n");
}

export function render404Page({
  title = "Página não encontrada — EAD Faculdade IDE",
  heading = "Página não encontrada",
  message = "A página que você procura não existe ou foi movida.",
  base = "/",
} = {}) {
  const assetBase = base.endsWith("/") ? base : `${base}/`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  ${renderDocumentHead({ title, robots: "noindex, follow", image: "", base: assetBase })}
</head>
<body class="site-layout">
  ${renderGtmBody()}
  ${renderHeader({ base: assetBase, ctaHref: "/paginas-de-cursos" })}
  <main id="conteudo" class="simple-page simple-page--center">
    <p class="eyebrow">Erro</p>
    <h1>${escapeHtml(heading)}</h1>
    <p class="simple-page__lead">${escapeHtml(message)}</p>
    <div class="simple-page__actions">
      <a class="btn btn--primary" href="/paginas-de-cursos">Ver cursos</a>
      <a class="btn btn--outline" href="/">Ir para a home</a>
    </div>
  </main>
  ${renderFooter({ base: assetBase })}
  ${renderSiteLayoutScripts({ base: assetBase })}
</body>
</html>`;
}
