const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ARROW_ICONS = {
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
};

function makeArrow(parent, dir, label, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `carousel-arrow carousel-arrow--${dir}`;
  btn.setAttribute("aria-label", label);
  btn.innerHTML = ARROW_ICONS[dir];
  btn.addEventListener("click", onClick);
  parent.appendChild(btn);
  return btn;
}

function syncDetailsAria(details) {
  const summary = details.querySelector("summary");
  if (!summary) return;
  const sync = () => summary.setAttribute("aria-expanded", details.open ? "true" : "false");
  sync();
  details.addEventListener("toggle", sync);
}

/** FAQ — uma pergunta aberta por vez */
document.querySelectorAll(".course-faq__list").forEach((list) => {
  list.querySelectorAll(".course-faq__item").forEach(syncDetailsAria);
  list.addEventListener(
    "toggle",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLDetailsElement) || !target.open) return;
      list.querySelectorAll(".course-faq__item[open]").forEach((item) => {
        if (item !== target) item.open = false;
      });
    },
    true,
  );
});

/** Mini-currículo da coordenação */
document.querySelectorAll(".coord-card__cv").forEach(syncDetailsAria);

/** Vídeo — troca a fachada pelo player só no clique */
document.querySelectorAll(".video-facade[data-embed]").forEach((button) => {
  button.addEventListener(
    "click",
    () => {
      const iframe = document.createElement("iframe");
      iframe.src = button.dataset.embed;
      iframe.title = button.getAttribute("aria-label") || "Vídeo do curso";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
      iframe.allowFullscreen = true;
      button.replaceWith(iframe);
      iframe.focus();
    },
    { once: true },
  );
});

/** Card do professor — no toque (sem hover) o clique vira o card.
 * Delegado no document p/ valer também nos clones do carrossel. */
if (window.matchMedia("(hover: none)").matches) {
  document.addEventListener("click", (event) => {
    const card = event.target instanceof Element && event.target.closest(".prof-card");
    if (card) card.classList.toggle("is-flipped");
  });
}

/** Professores — carrossel infinito com autoplay (1 card a cada 2s).
 * Clona os itens p/ dar a volta sem "pulo"; pausa no hover/foco. */
document.querySelectorAll("[data-profs-carousel]").forEach((viewport) => {
  const track = viewport.querySelector(".course-profs__track");
  if (!track) return;

  const originals = Array.from(track.children);
  // Não usa scrollWidth: o Chrome omite overflow à esquerda em alguns layouts.
  const overflows = () => {
    const first = originals[0].getBoundingClientRect();
    const last = originals[originals.length - 1].getBoundingClientRect();
    return last.right - first.left > viewport.clientWidth + 1;
  };
  if (originals.length < 2 || !overflows() || REDUCED_MOTION) return;

  viewport.classList.add("is-carousel");
  originals.forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.removeAttribute("tabindex");
    track.appendChild(clone);
  });

  let index = 0;
  let paused = false;

  const stepSize = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 16;
    return originals[0].getBoundingClientRect().width + gap;
  };

  const apply = (animate) => {
    track.style.transition = animate ? "transform 0.6s ease" : "none";
    track.style.transform = `translateX(-${index * stepSize()}px)`;
  };

  // Reancora sem animação na zona dos clones (mesmo visual, índice
  // normalizado). Sem transitionend: o fade dos cards borbulha até o track.
  const rebase = (to) => {
    index = to;
    apply(false);
    void track.offsetWidth;
  };

  const next = () => {
    if (index >= originals.length) rebase(index - originals.length);
    index += 1;
    apply(true);
  };

  const prev = () => {
    if (index <= 0) rebase(index + originals.length);
    index -= 1;
    apply(true);
  };

  makeArrow(viewport, "prev", "Professores anteriores", prev);
  makeArrow(viewport, "next", "Próximos professores", next);

  viewport.addEventListener("mouseenter", () => { paused = true; });
  viewport.addEventListener("mouseleave", () => { paused = false; });
  viewport.addEventListener("focusin", () => { paused = true; });
  viewport.addEventListener("focusout", () => { paused = false; });
  window.addEventListener("resize", () => apply(false));

  setInterval(() => {
    if (paused || document.hidden) return;
    next();
  }, 2000);
});

/** Coordenação — com 2+ pessoas, setas no desktop; no mobile empilha */
document.querySelectorAll('[data-coords-carousel="true"]').forEach((root) => {
  const track = root.querySelector(".course-coords__track");
  if (!track) return;
  const cards = Array.from(track.querySelectorAll(".coord-card"));
  if (cards.length < 2) return;

  const desktopMq = window.matchMedia("(min-width: 768px)");
  let index = 0;
  let prevBtn = null;
  let nextBtn = null;

  const stepSize = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    return cards[0].getBoundingClientRect().width + gap;
  };

  const apply = (animate) => {
    track.style.transition = animate && !REDUCED_MOTION ? "transform 0.4s ease" : "none";
    track.style.transform = `translateX(-${index * stepSize()}px)`;
    if (prevBtn) prevBtn.disabled = index <= 0;
    if (nextBtn) nextBtn.disabled = index >= cards.length - 1;
  };

  const go = (delta) => {
    index = Math.max(0, Math.min(cards.length - 1, index + delta));
    apply(true);
  };

  const enable = () => {
    root.classList.add("is-carousel");
    if (!prevBtn) {
      prevBtn = makeArrow(root, "prev", "Coordenação anterior", () => go(-1));
      nextBtn = makeArrow(root, "next", "Próxima coordenação", () => go(1));
    }
    apply(false);
  };

  const disable = () => {
    root.classList.remove("is-carousel");
    track.style.transition = "none";
    track.style.transform = "";
    prevBtn?.remove();
    nextBtn?.remove();
    prevBtn = nextBtn = null;
    index = 0;
  };

  const syncMode = () => (desktopMq.matches ? enable() : disable());
  syncMode();
  desktopMq.addEventListener("change", syncMode);
  window.addEventListener("resize", () => {
    if (desktopMq.matches) apply(false);
  });
});

/** Popup — opções de parcelamento */
const installmentsModal = document.getElementById("course-installments-modal");
if (installmentsModal instanceof HTMLDialogElement) {
  document.querySelectorAll("[data-open-installments]").forEach((trigger) => {
    trigger.addEventListener("click", () => installmentsModal.showModal?.());
  });
  installmentsModal.querySelector(".course-installments-modal__close")?.addEventListener("click", () => {
    installmentsModal.close();
  });
  installmentsModal.addEventListener("click", (event) => {
    if (event.target === installmentsModal) installmentsModal.close();
  });
}
