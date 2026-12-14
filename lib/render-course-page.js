/**
 * Página de pós-graduação — HTML semântico (sem Elementor), estilos em
 * assets/css/course.css. Dados vêm do CMS; tudo que vem dele passa por escapeHtml.
 */
import { renderTestimonialsSection, directVideoUrl } from "./testimonial-templates.js";
import {
  escapeHtml,
  safeHref,
  renderDocumentHead,
  renderFooter,
  renderGtmBody,
  renderHeader,
  renderSiteLayoutScripts,
} from "./site-layout.js";
import { renderCourseCard } from "./course-card.js";
import { resolveAssetUrl } from "./media-url.js";
import { parseRdEmbedCode, hasConfiguredRdEmbed } from "./rd-form-embed.js";
import siteConfig from "../data/site.json" with { type: "json" };

const SITE_URL = "https://ead.faculdadeide.edu.br";
// Assets locais — o host WordPress antigo (wp-content/uploads) está fora do ar.
const CHECK_BULLET_URL = "/assets/img/icon-check-bullet.svg";
const ARROW_BULLET_URL = "/assets/img/icon-arrow-bullet.svg";
const SELO_VD_URL = "/assets/img/SELO-VD-IDE-V2.svg";
const BTN_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none"><path d="M44 22C44 34.1503 34.1503 44 22 44C9.84974 44 0 34.1503 0 22C0 9.84974 9.84974 0 22 0C34.1503 0 44 9.84974 44 22Z" fill="white"></path><path d="M24.5977 16L31 22.4023L24.5977 28.8046" stroke="black" stroke-width="1.30605"></path><line x1="30.4833" y1="22.4209" x2="11.6674" y2="22.4209" stroke="black" stroke-width="1.30605"></line></svg>`;

const MINI_CV_CHEVRON = `<svg class="coord-mini-cv__chevron" aria-hidden="true" viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M143 352.3L7 216.3c-9.4-9.4-9.4-24.6 0-33.9l22.6-22.6c9.4-9.4 24.6-9.4 33.9 0l96.4 96.4 96.4-96.4c9.4-9.4 24.6-9.4 33.9 0l22.6 22.6c9.4 9.4 9.4 24.6 0 33.9l-136 136c-9.2 9.4-24.4 9.4-33.8 0z"/></svg>`;

const FAQ_CHEVRON = `<svg class="course-faq__chevron" aria-hidden="true" viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M143 352.3L7 216.3c-9.4-9.4-9.4-24.6 0-33.9l22.6-22.6c9.4-9.4 24.6-9.4 33.9 0l96.4 96.4 96.4-96.4c9.4-9.4 24.6-9.4 33.9 0l22.6 22.6c9.4 9.4 9.4 24.6 0 33.9l-136 136c-9.2 9.4-24.4 9.4-33.8 0z"/></svg>`;

/** Destaca a partir do "R$" (ex.: 24x de <span>R$ 277,08</span>). */
/** "R$ R$ 333,33" (erro comum de digitação no CMS) vira "R$ 333,33". */
export function normalizeCurrency(value) {
  return String(value ?? "").replace(/(R\s*\$\s*){2,}/gi, "R$ ").trim();
}

function formatPriceWithHighlight(value, { highlightClass = "course-investment__price-highlight" } = {}) {
  const text = normalizeCurrency(value);
  if (!text) return "";
  const currencyMatch = text.match(/R\s*\$/i);
  const idx = currencyMatch ? currencyMatch.index : -1;
  if (idx === -1) return escapeHtml(text);

  const prefix = text.slice(0, idx).trimEnd();
  const highlight = text.slice(idx).trimStart();
  if (!highlight) return escapeHtml(text);

  const marked = `<span class="${highlightClass}">${escapeHtml(highlight)}</span>`;
  return prefix ? `${escapeHtml(prefix)} ${marked}` : marked;
}

/** URL de mídia já escapada para atributo HTML. */
function assetUrl(path, base = "/") {
  return escapeHtml(resolveAssetUrl(path, { base }));
}

function renderComplementBanner(course, base) {
  const sc = course.secao_complementar || {};
  const img = sc.imagem?.trim();
  if (!img) return "";

  const mobileImg = sc.imagem_mobile?.trim();
  const contido = sc.formato === "contido";
  const margem = Number.isFinite(Number(sc.margem)) && sc.margem !== "" && sc.margem !== undefined
    ? Number(sc.margem)
    : 0;

  const sourceMobile = mobileImg
    ? `<source media="(max-width: 767px)" srcset="${assetUrl(mobileImg, base)}">`
    : "";

  const classes = [
    "course-complement-banner",
    contido ? "course-complement-banner--contido" : "",
    mobileImg ? "course-complement-banner--custom-mobile" : "",
  ].filter(Boolean).join(" ");

  return `<section class="${classes}" aria-label="Banner complementar" style="--banner-margin:${margem}px">
    <picture>
      ${sourceMobile}
      <img class="course-complement-banner__img" src="${assetUrl(img, base)}" alt="" loading="lazy" decoding="async" width="2560" height="360">
    </picture>
  </section>`;
}

const GUIDE_FEATURES = [
  {
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    text: "Informações completas sobre o curso",
  },
  {
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    text: "Conteúdo programático e diferenciais",
  },
  {
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/></svg>`,
    text: "Mercado de trabalho e oportunidades",
  },
];

const GUIDE_LOCK_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

function renderGuideSection(course, base) {
  const customImg = course.guia?.imagem?.trim();
  const guideImgTag = customImg
    ? `<img src="${assetUrl(customImg, base)}" alt="Guia do curso no celular" loading="lazy" decoding="async" width="480" height="628">`
    : `<img src="${base}assets/img/IMG-GUIA-DO-CURSO-01-480.webp" srcset="${base}assets/img/IMG-GUIA-DO-CURSO-01-480.webp 480w, ${base}assets/img/IMG-GUIA-DO-CURSO-01-960.webp 960w" sizes="(max-width: 767px) 80vw, 384px" alt="Guia do curso no celular" loading="lazy" decoding="async" width="480" height="628">`;

  const forms = course.formularios || {};
  const guide = parseRdEmbedCode(forms.guia_embed);

  // Formulário exposto na própria seção (sem popup) quando há embed configurado.
  // Campos em caixa branca com label flutuante (CSS) — layout da referência.
  const formCard = guide.formId
    ? `<div class="course-guide__form" data-rd-inline-form data-rd-form-id="${escapeHtml(guide.formId)}">
          ${guide.mountHtml}
        </div>
        <p class="course-guide__privacy">${GUIDE_LOCK_ICON}<span>Seus dados estão protegidos. Não enviamos spam.</span></p>`
    : `<button
          type="button"
          class="course-guide__cta hovers"
          data-open-guide-modal
        >
          <span class="course-guide__cta-icon">${BTN_ICON}</span>
          <span class="course-guide__cta-text">Baixar agora</span>
        </button>`;

  const features = GUIDE_FEATURES
    .map((f) => `<li>${f.icon}<span>${f.text}</span></li>`)
    .join("\n          ");

  return `<section class="course-guide" id="guia-do-curso">
    <div class="container course-guide__inner${guide.formId ? " course-guide__inner--form" : ""}">
      <div class="course-guide__text">
        <p class="course-guide__eyebrow">Guia do curso</p>
        <h2>Baixe o guia do seu curso e entenda tudo sobre ele</h2>
        <ul class="course-guide__features">
          ${features}
        </ul>
      </div>
      <div class="course-guide__panel">
        ${formCard}
      </div>
      <div class="course-guide__media">
        ${guideImgTag}
      </div>
    </div>
  </section>`;
}

function renderInvestmentCta(inv, inscricaoLink, { useModal = false } = {}) {
  const ctaText = escapeHtml(inv.texto_botao || "Adquira");
  const inner = `<span class="course-investment__cta-icon">${BTN_ICON}</span><span class="course-investment__cta-text">${ctaText}</span>`;

  if (useModal) {
    return `<button type="button" class="course-investment__cta hovers" data-open-investment-modal>${inner}</button>`;
  }

  const ctaHref = escapeHtml(safeHref(inv.link_botao, inscricaoLink));
  return `<a class="course-investment__cta hovers" href="${ctaHref}" target="_blank" rel="noopener">${inner}</a>`;
}

function renderRdFormModal({
  id,
  title,
  subtitle,
  formId,
  mountHtml,
  emptyMessage = "Formulário indisponível no momento.",
}) {
  const body = formId
    ? `<div class="course-rd-modal__embed">${mountHtml}</div>`
    : `<p class="course-rd-modal__empty">${escapeHtml(emptyMessage)}</p>`;

  return `<dialog
    class="course-rd-modal"
    id="${escapeHtml(id)}"
    aria-labelledby="${escapeHtml(id)}-title"
    data-rd-form-id="${escapeHtml(formId)}"
  >
    <div class="course-rd-modal__panel">
      <button type="button" class="course-rd-modal__close" aria-label="Fechar formulário">
        <span aria-hidden="true">&times;</span>
      </button>
      <h2 id="${escapeHtml(id)}-title" class="course-rd-modal__title">${escapeHtml(title)}</h2>
      ${subtitle ? `<p class="course-rd-modal__subtitle">${escapeHtml(subtitle)}</p>` : ""}
      ${body}
    </div>
  </dialog>`;
}

function renderCourseFormModals(course) {
  const forms = course.formularios || {};
  const guide = parseRdEmbedCode(forms.guia_embed);
  const investment = parseRdEmbedCode(forms.investimento_embed);
  const modals = [];

  // Com embed configurado, o formulário do guia fica exposto na seção
  // (renderGuideSection) — o modal só existe como aviso quando não há embed.
  if (!guide.formId) {
    modals.push(
      renderRdFormModal({
        id: "course-guide-modal",
        title: forms.guia_titulo || "Baixe o guia do curso",
        subtitle: forms.guia_subtitulo || "Preencha seus dados para receber o material.",
        formId: "",
        mountHtml: "",
        emptyMessage: "Configure o formulário RD Station deste curso no painel admin.",
      }),
    );
  }

  modals.push(
    renderRdFormModal({
      id: "course-investment-modal",
      title: forms.investimento_titulo || "Garanta sua vaga",
      subtitle: "",
      formId: investment.formId,
      mountHtml: investment.mountHtml,
      emptyMessage: "Configure o formulário RD Station deste curso no painel admin.",
    }),
  );

  return modals.join("\n  ");
}

function absUrl(path) {
  if (!path) return SITE_URL;
  if (/^https?:\/\//.test(path)) return path;
  // Canonical/OG exigem URL absoluta do domínio de produção — nunca relativa
  // nem do host de preview (resolveAssetUrl depende de env e pode devolver ambos).
  const resolved = resolveAssetUrl(path, { absolute: true });
  const pathOnly = resolved.replace(/^https?:\/\/[^/]+/i, "");
  return `${SITE_URL}${pathOnly.startsWith("/") ? "" : "/"}${pathOnly}`;
}

function byId(list, id) {
  return list.find((item) => item.id === id) || null;
}

function coursePublicPath(course) {
  const slug = course?.slug || course?.id || "";
  if (!slug) return "/pos-graduacao";
  const fromSlug = `/pos-graduacao/${slug}`;
  const canonical = course?.seo?.canonical?.trim();
  if (canonical) {
    const path = canonical.startsWith("/") ? canonical : `/${canonical}`;
    if (path === fromSlug || path.endsWith(`/${slug}`)) return path;
  }
  return fromSlug;
}

function youtubeEmbed(url) {
  if (!url) return "";
  const match = String(url).trim().match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}

function statusClass(statusId) {
  const map = {
    "inscricoes-abertas": "status-inscricoes-abertas",
    "pre-inscricao": "status-pre-inscricao",
    "turma-confirmada": "status-turma-confirmada",
    "ultimas-vagas": "status-ultimas-vagas",
  };
  return map[statusId] || "status-inscricoes-abertas";
}

function formatPill(value, fallback) {
  if (!value) return fallback;
  return value.replace(/\b(\d+)\s*horas\b/i, "$1 Horas").replace(/\b(\d+)\s*meses\b/i, "$1 Meses");
}

const MONTHS = {
  janeiro: 1, fevereiro: 2, "março": 3, marco: 3, abril: 4, maio: 5, junho: 6,
  julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
};

/** "17 de outubro de 2026" → "2026-10-17"; texto livre que não bate → "". */
export function parseBrDate(text) {
  const m = String(text || "").toLowerCase().match(/(\d{1,2})\s+de\s+([a-zç]+)\s+de\s+(\d{4})/);
  if (!m || !MONTHS[m[2]]) return "";
  return `${m[3]}-${String(MONTHS[m[2]]).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

function renderJsonLd(course, faq, { pageUrl, coverUrl, info, inscricaoLink }) {
  const orgId = `${SITE_URL}/#organization`;
  const hours = String(info.carga_horaria || "").match(/\d+/)?.[0];
  const startDate = parseBrDate(info.inicio_previsto);
  const description = course.seo?.description || course.subtitulo || course.titulo;

  const instance = {
    "@type": "CourseInstance",
    courseMode: "online",
    inLanguage: "pt-BR",
    ...(hours ? { courseWorkload: `PT${hours}H` } : {}),
    ...(startDate ? { startDate } : {}),
  };

  const graph = [
    {
      "@type": "EducationalOrganization",
      "@id": orgId,
      name: "Faculdade IDE EAD",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/assets/img/LOGO-IDE-ONLINE-02.svg`,
      sameAs: siteConfig.sameAs || [],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Pós-Graduação", item: `${SITE_URL}/paginas-de-cursos/pos-graduacao` },
        { "@type": "ListItem", position: 3, name: course.titulo, item: pageUrl },
      ],
    },
    {
      "@type": "Course",
      "@id": `${pageUrl}#course`,
      name: course.titulo,
      description,
      url: pageUrl,
      image: coverUrl,
      inLanguage: "pt-BR",
      educationalLevel: "Pós-Graduação Lato Sensu",
      educationalCredentialAwarded: "Certificado de Especialização (Pós-Graduação Lato Sensu)",
      provider: { "@id": orgId },
      hasCourseInstance: instance,
      offers: {
        "@type": "Offer",
        category: "Paid",
        url: /^https?:\/\//.test(inscricaoLink) ? inscricaoLink : pageUrl,
      },
    },
  ];

  const faqItems = (faq || []).filter((item) => item?.pergunta && item?.resposta);
  if (faqItems.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqItems.slice(0, 10).map((item) => ({
        "@type": "Question",
        name: item.pergunta,
        acceptedAnswer: { "@type": "Answer", text: String(item.resposta).replace(/<[^>]+>/g, " ").trim() },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

function renderModulesGrid(modulos) {
  return modulos
    .map((mod, index) => {
      const body = mod.itens?.length
        ? `<ul class="course-modules__list">${mod.itens
            .map(
              (line, itemIndex) =>
                `<li class="course-modules__item">
          <span class="course-modules__item-index" aria-hidden="true">${String(itemIndex + 1).padStart(2, "0")}</span>
          <span class="course-modules__item-text">${escapeHtml(line)}</span>
        </li>`,
            )
            .join("")}</ul>`
        : mod.resposta
          ? `<p class="course-modules__text">${escapeHtml(mod.resposta)}</p>`
          : "";
      return `<article class="course-modules__card">
        <header class="course-modules__head">
          <h3 class="course-modules__title">${escapeHtml(mod.titulo || `Módulo ${index + 1}`)}</h3>
        </header>
        <div class="course-modules__body">${body}</div>
      </article>`;
    })
    .join("");
}

function renderModulesSection(modulos) {
  if (!modulos?.length) return "";

  return `<section class="course-modules-section" aria-labelledby="course-modules-title">
    <div class="course-modules-section__inner">
      <h2 id="course-modules-title" class="course-modules-section__title">O que você vai aprender</h2>
      <div class="course-modules">${renderModulesGrid(modulos)}</div>
    </div>
  </section>`;
}

function renderFaqSection(faq) {
  if (!faq?.length) return "";

  const items = faq
    .map((item) => {
      const pergunta = escapeHtml(item.pergunta || item.titulo || "");
      const resposta = escapeHtml(item.resposta || "");
      if (!pergunta) return "";
      return `<details class="course-faq__item">
        <summary class="course-faq__question">
          <span class="course-faq__icon">${FAQ_CHEVRON}</span>
          <span class="course-faq__question-text">${pergunta}</span>
        </summary>
        <div class="course-faq__panel">
          <div class="course-faq__panel-inner">
            <div class="course-faq__answer"><p>${resposta}</p></div>
          </div>
        </div>
      </details>`;
    })
    .filter(Boolean)
    .join("");

  if (!items) return "";

  return `<section class="course-faq" aria-labelledby="course-faq-title">
    <div class="course-faq__inner">
      <h2 id="course-faq-title" class="course-faq__title">Perguntas frequentes</h2>
      <div class="course-faq__list">${items}</div>
    </div>
  </section>`;
}

function renderInstallmentsModal(opcoes) {
  if (!opcoes?.length) return "";

  const items = opcoes
    .map((op) => {
      const descricao = escapeHtml(op.descricao || "");
      const valor = String(op.valor || "").trim();
      const valorHtml = valor
        ? formatPriceWithHighlight(valor, { highlightClass: "course-installments-modal__value" })
        : "";
      const desconto = op.desconto
        ? `<span class="course-installments-modal__discount">(${escapeHtml(op.desconto)})</span>`
        : "";
      if (!descricao && !valor) return "";
      return `<li class="course-installments-modal__option">
        ${descricao ? `<p class="course-installments-modal__label">${descricao}</p>` : ""}
        ${valorHtml ? `<p class="course-installments-modal__price">${valorHtml}</p>` : ""}
        ${desconto}
      </li>`;
    })
    .filter(Boolean)
    .join("");

  if (!items) return "";

  return `<dialog class="course-installments-modal" id="course-installments-modal" aria-labelledby="course-installments-modal-title">
    <div class="course-installments-modal__panel">
      <button type="button" class="course-installments-modal__close" aria-label="Fechar opções de parcelamento">
        <span aria-hidden="true">&times;</span>
      </button>
      <h2 id="course-installments-modal-title" class="course-installments-modal__title">Opções de parcelamento</h2>
      <ul class="course-installments-modal__grid">${items}</ul>
    </div>
  </dialog>`;
}

function renderInvestmentSection(inv, inscricaoLink, base, formularios = {}) {
  const beneficios = (inv.beneficios || []).filter(Boolean);
  const opcoesParcelamento = (inv.opcoes_parcelamento || []).filter(
    (op) => op?.descricao?.trim() || op?.valor?.trim(),
  );
  if (!beneficios.length && !inv.oferta_valor) return "";

  const investmentEmbedRaw = String(formularios.investimento_embed || "").trim();
  const useInvestmentModal = hasConfiguredRdEmbed(investmentEmbedRaw);
  // Só exibe o link de descontos quando o curso tem PDF próprio. URLs de
  // wp-content apontam p/ o WordPress antigo (fora do ar) — tratadas como vazias.
  const pdfRaw = String(inv.pdf_descontos || "").trim();
  const pdfDescontos = /wp-content/i.test(pdfRaw) ? "" : pdfRaw;
  const pdfHref = assetUrl(pdfDescontos, base); // assetUrl já escapa
  const listHtml = beneficios
    .map((b) => `<li>${escapeHtml(b)}</li>`)
    .join("");

  return `<section class="course-investment" id="investimento" aria-labelledby="investimento-title" style="--course-investment-check-icon:url('${ARROW_BULLET_URL}')">
    <div class="course-investment__inner">
      <div class="course-investment__benefits">
        <div class="course-investment__seal">
          <img src="${SELO_VD_URL}" width="96" height="96" alt="" loading="lazy">
        </div>
        <h2 class="course-investment__title" id="investimento-title">Com esse investimento, você garante:</h2>
        ${listHtml ? `<ul class="course-investment__list">${listHtml}</ul>` : ""}
        ${renderInvestmentCta(inv, inscricaoLink, { useModal: useInvestmentModal })}
      </div>
      <div class="course-investment__pricing">
        <span class="course-investment__badge">${escapeHtml(inv.oferta_label || "Oferta de lançamento")}</span>
        ${inv.oferta_valor ? `<p class="course-investment__price">${formatPriceWithHighlight(inv.oferta_valor)}</p>` : ""}
        ${inv.taxa_inscricao ? `<p class="course-investment__fee">${formatPriceWithHighlight(inv.taxa_inscricao, { highlightClass: "course-investment__fee-highlight" })}</p>` : ""}
        <div class="course-investment__links">
          ${
            opcoesParcelamento.length
              ? `<button type="button" class="course-investment__link-btn" data-open-installments>Confira outras opções de parcelamento.</button>`
              : ""
          }
          ${pdfDescontos ? `<a href="${pdfHref}" download="descontos-especiais.pdf" target="_blank" rel="noopener">Confira descontos especiais.</a>` : ""}
        </div>
      </div>
    </div>
  </section>
  ${renderInstallmentsModal(opcoesParcelamento)}`;
}

const ICON_ARROW = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const ICON_PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>`;
const ICON_CHEVRON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

function isExternal(href) {
  return /^https?:\/\//i.test(String(href || ""));
}

function linkTarget(href) {
  return isExternal(href) ? ' target="_blank" rel="noopener"' : "";
}

function renderCoordCard(coord, base) {
  const cv = (coord.mini_curriculo || []).filter(Boolean);
  return `<article class="coord-card">
    <img class="coord-card__photo" src="${assetUrl(coord.foto, base)}" alt="${escapeHtml(coord.nome)}" width="96" height="96" loading="lazy" decoding="async">
    <p class="coord-card__role">Coordenação</p>
    <h3 class="coord-card__name">${escapeHtml(coord.nome)}</h3>
    ${
      cv.length
        ? `<details class="coord-card__cv">
      <summary>Mini-currículo ${ICON_CHEVRON}</summary>
      <ul>${cv.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
    </details>`
        : ""
    }
  </article>`;
}

function renderProfCard(prof, base) {
  const bio = prof.descricao || prof.titulo || "";
  return `<li class="prof-card" tabindex="0">
    <img class="prof-card__photo" src="${assetUrl(prof.foto, base)}" alt="${escapeHtml(prof.nome)}" width="240" height="320" loading="lazy" decoding="async">
    <div class="prof-card__front"><h3 class="prof-card__name">${escapeHtml(prof.nome)}</h3></div>
    <div class="prof-card__back">
      <h3 class="prof-card__name">${escapeHtml(prof.nome)}</h3>
      ${bio ? `<p class="prof-card__bio">${escapeHtml(bio)}</p>` : ""}
    </div>
  </li>`;
}

/** Vídeo do YouTube como "fachada": só baixa o player (~1 MB) quando a pessoa clica. */
function renderVideo({ embed, fileVideo, titulo }) {
  if (embed) {
    const id = embed.split("/").pop();
    return `<button type="button" class="video-facade" data-embed="https://www.youtube-nocookie.com/embed/${escapeHtml(id)}?autoplay=1&rel=0" aria-label="Assistir ao vídeo do curso ${escapeHtml(titulo)}">
        <img src="https://i.ytimg.com/vi/${escapeHtml(id)}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">
        <span class="video-facade__play">${ICON_PLAY}</span>
      </button>`;
  }
  if (fileVideo) {
    return `<video class="course-about__file" src="${escapeHtml(fileVideo)}" title="Vídeo do curso ${escapeHtml(titulo)}" controls preload="none" playsinline></video>`;
  }
  return "";
}

function renderRelated(course, ctx) {
  const others = ctx.courses.filter((c) => c.id !== course.id && c.publicado !== false && (c.slug || c.id));
  // Mesma área primeiro: o "relacionado" fica relacionado de verdade.
  const sameArea = others.filter((c) => c.area_id && c.area_id === course.area_id);
  const rest = others.filter((c) => !sameArea.includes(c));
  const related = [...sameArea, ...rest].slice(0, 4);
  if (!related.length) return "";

  const statusName = (id) => byId(ctx.statuses, id)?.nome || "";
  const cards = related
    .map((rel) =>
      renderCourseCard({
        titulo: rel.titulo,
        url: coursePublicPath(rel),
        imagem: resolveAssetUrl(rel.imagem_capa, { base: "/" }),
        nivel: "Pós-Graduação",
        status: statusName(rel.status_curso_id),
      }),
    )
    .join("\n");

  return `<section class="course-related" aria-labelledby="related-title">
    <div class="container">
      <div class="section-head">
        <h2 id="related-title">Cursos que você pode se interessar</h2>
      </div>
      <div class="course-grid course-related__grid">${cards}</div>
      <p class="course-related__more"><a class="btn btn--outline" href="/paginas-de-cursos/pos-graduacao">Veja mais opções</a></p>
    </div>
  </section>`;
}

export function renderCoursePage(course, ctx) {
  const base = "/";
  const info = course.informacoes || {};
  const hero = course.hero || {};
  const inv = course.investimento || {};
  const seo = course.seo || {};
  const pageUrl = absUrl(coursePublicPath(course));
  const coverUrl = absUrl(course.imagem_capa);
  const titulo = escapeHtml(course.titulo);

  const status = byId(ctx.statuses, course.status_curso_id);
  const effectiveStatusId =
    (course.status_curso_id || status?.id) === "turma-confirmada" || Boolean(info.confirmado)
      ? "turma-confirmada"
      : course.status_curso_id || status?.id;
  const statusLabel = byId(ctx.statuses, effectiveStatusId)?.nome || status?.nome || "Inscrições Abertas";
  const inscricaoLink = safeHref(hero.link_botao || inv.link_botao, "#investimento");

  // Cursos sem vídeo próprio usam o vídeo institucional (data/site.json).
  const videoUrl = info.video?.trim() || String(siteConfig.institutionalVideo || "").trim();
  const embed = youtubeEmbed(videoUrl);
  const fileVideo = embed ? "" : directVideoUrl(videoUrl);
  const videoHtml = renderVideo({ embed, fileVideo, titulo: course.titulo });

  const facts = [
    formatPill(info.carga_horaria, "360 Horas"),
    formatPill(info.duracao, "12 Meses"),
    info.modalidade?.includes("EAD") || info.modalidade?.includes("Online") ? "Online" : info.modalidade || "Online",
  ];

  const infobar = [
    info.inicio_previsto && {
      icon: "MaterialSymbolsLightEventNoteRounded.svg",
      label: `${effectiveStatusId === "turma-confirmada" ? "Início confirmado" : "Início previsto"}: ${info.inicio_previsto}`,
    },
    info.aulas && { icon: "SolarPlayStreamBold.svg", label: info.aulas },
    { icon: "MaterialSymbolsTouchTripleRounded.svg", label: "Plataforma interativa" },
    { icon: "e-mec.webp", label: "Reconhecido pelo e-MEC", wide: true },
  ].filter(Boolean);

  const coords = (course.coordenacao_ids || []).map((id) => byId(ctx.coordination, id)).filter(Boolean);
  const professors = (course.professor_ids || []).map((id) => byId(ctx.professors, id)).filter(Boolean);
  const audience = (course.publico_alvo || []).filter((item) => item?.texto);
  const modulos = course.modulos || [];

  const title = seo.title || `${course.titulo} | Pós-Graduação EAD — Faculdade IDE`;
  const description = seo.description || course.subtitulo || `Pós-graduação EAD em ${course.titulo} com aulas ao vivo na Faculdade IDE.`;

  const aboutSection =
    videoHtml || coords.length
      ? `<section class="course-about" aria-labelledby="about-title">
      <div class="container course-about__grid${videoHtml ? "" : " course-about__grid--solo"}">
        <div class="course-about__main">
          <h2 class="course-tag-title" id="about-title">Conheça o curso</h2>
          ${videoHtml ? `<div class="course-about__video">${videoHtml}</div>` : ""}
        </div>
        ${
          coords.length
            ? `<div class="course-coords" data-coords-carousel="${coords.length > 1}">
          <div class="course-coords__viewport"><div class="course-coords__track">${coords.map((c) => renderCoordCard(c, base)).join("")}</div></div>
        </div>`
            : ""
        }
      </div>
    </section>`
      : "";

  const audienceSection = audience.length
    ? `<section class="course-audience" aria-labelledby="audience-title">
      <div class="container">
        <div class="section-head"><h2 id="audience-title">Esse curso é para quem:</h2></div>
        <ul class="course-audience__grid">
          ${audience
            .map((item) => {
              const icon = item.imagem?.trim() ? assetUrl(item.imagem.trim(), base) : CHECK_BULLET_URL;
              return `<li class="course-audience__item">
            <img src="${icon}" alt="" width="32" height="32" loading="lazy">
            ${item.titulo?.trim() ? `<h3>${escapeHtml(item.titulo.trim())}</h3>` : ""}
            <p>${escapeHtml(item.texto)}</p>
          </li>`;
            })
            .join("")}
        </ul>
      </div>
    </section>`
    : "";

  const profsSection = professors.length
    ? `<section class="course-profs" aria-labelledby="profs-title">
      <div class="container course-profs__grid">
        <div class="course-profs__head">
          <h2 id="profs-title">Conheça os professores que são referência</h2>
          <img src="${base}assets/img/ICON-BUT-V1.svg" width="32" height="32" alt="" loading="lazy">
        </div>
        <div class="course-profs__viewport" data-profs-carousel>
          <ul class="course-profs__track">${professors.map((p) => renderProfCard(p, base)).join("")}</ul>
        </div>
      </div>
    </section>`
    : "";

  return `<!DOCTYPE html>
<html lang="pt-BR" prefix="og: https://ogp.me/ns#">
<head>
  ${renderDocumentHead({
    title,
    description,
    canonical: pageUrl,
    image: coverUrl,
    imageAlt: course.titulo,
    styles: ["course.css", "course-modules.css", "course-guide.css", "course-investment.css", "course-faq.css", "rd-form-course.css", "testimonials.css"],
    jsonLd: renderJsonLd(course, course.faq, { pageUrl, coverUrl, info, inscricaoLink }),
    base,
    extra: `<link rel="dns-prefetch" href="//d335luupugsy2.cloudfront.net">`,
  })}
</head>
<body class="site-layout course-page">
  ${renderGtmBody()}
  ${renderHeader({ base, ctaHref: inscricaoLink })}
  <main id="conteudo">
    <section class="course-hero" aria-labelledby="course-title">
      <div class="container course-hero__grid">
        <div class="course-hero__content">
          <nav class="breadcrumb" aria-label="Você está em">
            <ol>
              <li><a href="/">Início</a></li>
              <li><a href="/paginas-de-cursos/pos-graduacao">Pós-Graduação</a></li>
              <li aria-current="page">${titulo}</li>
            </ol>
          </nav>
          <p class="course-hero__level">Pós-Graduação</p>
          <h1 class="course-hero__title" id="course-title">${titulo}</h1>
          ${course.subtitulo ? `<p class="course-hero__subtitle">${escapeHtml(course.subtitulo.replace(/\.$/, ""))}</p>` : ""}
          <ul class="course-hero__facts">${facts.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
          <a class="btn btn--orange btn--lg course-hero__cta" href="${escapeHtml(inscricaoLink)}"${linkTarget(inscricaoLink)}>${escapeHtml(hero.texto_botao || "Inscreva-se")} ${ICON_ARROW}</a>
        </div>
        <figure class="course-hero__media">
          <img class="course-hero__img" src="${assetUrl(course.imagem_capa, base)}" alt="${titulo}" width="1200" height="630" fetchpriority="high" decoding="async">
          <figcaption class="course-status ${statusClass(effectiveStatusId)}">${escapeHtml(statusLabel)}</figcaption>
        </figure>
      </div>
    </section>

    <section class="course-infobar" aria-label="Destaques do curso">
      <ul class="container course-infobar__list">
        ${infobar
          .map(
            (item) => `<li class="course-infobar__item${item.wide ? " course-infobar__item--wide" : ""}">
          <img src="${base}assets/img/${item.icon}" alt="" width="${item.wide ? 68 : 24}" height="24">
          <span>${escapeHtml(item.label)}</span>
        </li>`,
          )
          .join("")}
      </ul>
    </section>

    ${aboutSection}

    ${modulos.length ? renderModulesSection(modulos) : ""}

    ${renderGuideSection(course, base)}

    ${audienceSection}

    ${profsSection}

    ${renderTestimonialsSection(course, ctx, base)}

    ${renderComplementBanner(course, base)}

    ${renderInvestmentSection(inv, inscricaoLink, base, course.formularios || {})}

    ${renderFaqSection(course.faq)}

    ${renderRelated(course, ctx)}
  </main>
  ${renderFooter({ base })}
  ${renderCourseFormModals(course)}
  ${renderSiteLayoutScripts({ base })}
  <script src="https://d335luupugsy2.cloudfront.net/js/rdstation-forms/stable/rdstation-forms.min.js" defer></script>
  <script src="${base}assets/js/rd-form-course.js" defer></script>
  <script src="${base}assets/js/course-page.js" defer></script>
</body>
</html>`;
}
