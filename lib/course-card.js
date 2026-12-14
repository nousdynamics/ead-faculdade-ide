/**
 * Card de curso renderizado no servidor (catálogo e "cursos relacionados").
 * A marcação espelha renderCard() de assets/js/catalog.js — mudar os dois juntos.
 */
import { escapeHtml } from "./site-layout.js";

const ARROW = `<svg viewBox="0 0 320 320" aria-hidden="true"><path d="M182.56 230.773 173.134 221.173 227.64 166.667H66.667V153.333H227.64L173.134 98.827 182.56 89.227 253.334 160 182.56 230.773Z"/></svg>`;

/**
 * @param {{ titulo: string, url: string, imagem: string, nivel?: string, area?: string, status?: string }} course
 * @param {{ headingLevel?: 2|3 }} [options]
 */
export function renderCourseCard(course, { headingLevel = 3 } = {}) {
  const h = `h${headingLevel}`;
  const titulo = escapeHtml(course.titulo);
  return `<article class="course-card" data-nivel="${escapeHtml(course.nivel)}" data-area="${escapeHtml(course.area)}" data-status="${escapeHtml(course.status)}">
  <img class="course-card__img" src="${escapeHtml(course.imagem)}" alt="${titulo}" width="1200" height="630" loading="lazy" decoding="async">
  <div class="course-card__body">
    <span class="course-card__tag">${escapeHtml(course.nivel || "Curso")}</span>
    <${h} class="course-card__title"><a href="${escapeHtml(course.url)}">${titulo}</a></${h}>
    ${course.status ? `<p class="course-card__meta">${escapeHtml(course.status)}</p>` : ""}
    <span class="course-card__btn" aria-hidden="true">Conhecer o curso ${ARROW}</span>
  </div>
</article>`;
}
