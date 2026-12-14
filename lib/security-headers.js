/**
 * Headers de segurança de todas as respostas, numa fonte só:
 * - Worker (cloudflare/worker/index.js) aplica nas respostas da API e das páginas;
 * - cloudflare/scripts/build-assets.mjs gera o _headers dos assets estáticos;
 * - vercel.json repete à mão (JSON não importa JS); tests/security-headers.test.mjs
 *   falha se os dois divergirem.
 *
 * CSP sem script-src de propósito: GTM, RD Station e YouTube carregam scripts de
 * vários domínios que mudam sem aviso. As diretivas abaixo fecham o que dá para
 * fechar sem risco de quebrar o site: <base> injetado, plugins, iframe por terceiros
 * e recurso em http.
 */
export const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Content-Security-Policy": "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; upgrade-insecure-requests",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Permissions-Policy":
    "accelerometer=(), browsing-topics=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
};

/** Conteúdo do arquivo _headers dos assets no Cloudflare (equivale aos "headers" do vercel.json). */
export function cloudflareHeadersFile({ previewHost = "" } = {}) {
  const all = Object.entries(SECURITY_HEADERS)
    .map(([name, value]) => `  ${name}: ${value}`)
    .join("\n");

  return `/assets/*
  Cache-Control: public, max-age=300, s-maxage=86400, stale-while-revalidate=604800

/admin
  X-Robots-Tag: noindex, nofollow

/admin/*
  X-Robots-Tag: noindex, nofollow

/*
${all}
${previewHost ? `\nhttps://${previewHost}/*\n  X-Robots-Tag: noindex\n` : ""}`;
}
