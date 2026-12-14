/**
 * Motion — reveal ao rolar, stagger em grids e sombra do header.
 * A primeira seção do <main> (hero) nunca é escondida: pinta sem esperar JS.
 */
(function () {
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // [container, filhos] — os filhos entram em sequência.
  var STAGGER_GROUPS = [
    ["#courseGrid", ".course-card"],
    [".benefits", ".benefits__cell"],
    [".reviews-track", ".review-card"],
    [".course-modules", ".course-modules__card"],
    [".course-audience__grid", ".course-audience__item"],
    [".testimonials-section__grid", ".testimonial-card"],
    [".course-faq__list", ".course-faq__item"],
    [".course-related__grid", ".course-card"],
  ];

  var LIFT_SELECTORS = ".course-card, .testimonial-card, .review-card";

  var observer = null;
  var observed = new WeakSet();

  function addReveal(el, delay) {
    if (!el || observed.has(el)) return;
    el.classList.add("motion-reveal");
    if (typeof delay === "number") el.style.setProperty("--motion-delay", delay + "s");
    observed.add(el);
    if (observer) observer.observe(el);
  }

  function setupStagger(container, childSelector, step) {
    if (!container) return;
    var index = 0;
    container.querySelectorAll(childSelector).forEach(function (child) {
      if (child.classList.contains("is-hidden")) return;
      addReveal(child, Math.min(index, 6) * (step || 0.06));
      index += 1;
    });
  }

  function staggerIn(section) {
    var found = false;
    STAGGER_GROUPS.forEach(function (pair) {
      section.querySelectorAll(pair[0]).forEach(function (container) {
        found = true;
        setupStagger(container, pair[1]);
      });
    });
    return found;
  }

  function setupSections() {
    var sections = document.querySelectorAll("main > section");
    sections.forEach(function (section, i) {
      if (i === 0) return;
      if (staggerIn(section)) {
        addReveal(section.querySelector(".section-head"));
        return;
      }
      addReveal(section);
    });
  }

  function setupLift() {
    if (!window.matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(LIFT_SELECTORS).forEach(function (el) {
      el.classList.add("motion-lift");
    });
  }

  function setupHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function setupObserver() {
    if (REDUCED || typeof IntersectionObserver === "undefined") {
      document.documentElement.classList.add("motion-reduced");
      document.querySelectorAll(".motion-reveal").forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );

    document.querySelectorAll(".motion-reveal:not(.is-visible)").forEach(function (el) {
      observer.observe(el);
    });
  }

  function init() {
    setupHeaderScroll();
    setupLift();
    if (!REDUCED) setupSections();
    setupObserver();
  }

  function refreshStagger(containerSelector, childSelector) {
    var container = document.querySelector(containerSelector);
    if (!container) return;
    container.querySelectorAll(childSelector).forEach(function (child) {
      child.classList.remove("motion-reveal", "is-visible");
      child.style.removeProperty("--motion-delay");
      observed.delete(child);
    });
    if (REDUCED) return;
    setupStagger(container, childSelector + ":not(.is-hidden)", 0.04);
  }

  window.SiteMotion = {
    refreshCourseGrid: function () {
      refreshStagger("#courseGrid", ".course-card");
      setupLift();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
