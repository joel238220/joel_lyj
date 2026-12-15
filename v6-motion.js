/* The desktop journey follows native scroll. Smaller screens read as a photo essay. */
(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const section = document.querySelector(".reverie-journey");
  const stage = section?.querySelector(".journey-stage");
  if (!header || !stage) return;

  const scenes = [...section.querySelectorAll(".journey-scene")].map(article => ({
    article,
    mat: article.querySelector(".v6-image-mat"),
    image: article.querySelector(".v6-image-mat img"),
    caption: article.querySelector(".journey-photo-caption"),
    copy: article.querySelector(".journey-copy")
  }));
  if (!scenes.length) return;

  const dots = [...section.querySelectorAll("[data-journey-go]")];
  const progress = section.querySelector(".journey-progress-fill");
  const stars = section.querySelector(".journey-stars");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const wideViewport = matchMedia("(min-width: 900px) and (min-height: 680px)");
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const ease = value => {
    const x = clamp(value);
    return x * x * (3 - 2 * x);
  };

  let headerHeight = 0;
  let start = 0;
  let travel = 1;
  let pinned = false;
  let frame = 0;
  let previousTime = 0;
  let target = 0;
  let displayed = 0;
  let active = -1;
  let visible = [];

  function measure() {
    const height = Math.round(header.getBoundingClientRect().height);
    if (headerHeight !== height) {
      headerHeight = height;
      document.documentElement.style.setProperty("--v6-header-height", height + "px");
    }
    if (pinned) {
      start = window.scrollY + section.getBoundingClientRect().top - headerHeight;
      travel = Math.max(1, section.offsetHeight - stage.offsetHeight);
    }
  }

  function setActive(index) {
    if (active === index) return;
    const hadChapterFocus = scenes[active]?.article.contains(document.activeElement);
    scenes.forEach(({ article }, i) => {
      article.inert = i !== index;
      article.classList.toggle("v6-active", i === index);
    });
    if (hadChapterFocus) dots[index]?.focus({ preventScroll: true });
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-current", i === index);
      if (i === index) dot.setAttribute("aria-current", "step");
      else dot.removeAttribute("aria-current");
    });
    active = index;
  }

  function paintScene(index, phase, photoOpacity, textOpacity, textShift, incoming) {
    const { article, mat, image, caption, copy } = scenes[index];
    article.classList.add("is-journey-visible");
    article.classList.toggle("is-journey-incoming", incoming);
    mat.style.opacity = photoOpacity;
    // The drift is tied to this chapter's center, so it stays continuous when
    // the incoming layer becomes the base image.
    const distance = clamp(phase - index, -1, 1);
    image.style.transform = "translate3d(0," + (-distance * 8).toFixed(2) + "px,0) scale(1.05)";
    caption.style.opacity = textOpacity;
    copy.style.opacity = textOpacity;
    copy.style.transform = "translate3d(0," + textShift.toFixed(2) + "px,0)";
  }

  function paint(position) {
    const phase = position * scenes.length - 0.5;
    const base = clamp(Math.floor(phase), 0, scenes.length - 1);
    const next = base + 1;
    const local = phase - base;
    const mix = next < scenes.length ? ease((local - 0.25) / 0.5) : 0;
    const layers = mix > 0 ? [base, next] : [base];

    for (const index of visible) {
      if (!layers.includes(index)) scenes[index].article.classList.remove("is-journey-visible", "is-journey-incoming");
    }
    visible = layers;

    const outgoingText = 1 - ease(mix / 0.74);
    paintScene(base, phase, 1, outgoingText, -10 * mix, false);
    if (mix > 0) {
      const incomingText = ease((mix - 0.26) / 0.74);
      paintScene(next, phase, mix, incomingText, 10 * (1 - mix), true);
    }
    setActive(mix >= 0.5 ? next : base);
    if (progress) progress.style.transform = "scaleX(" + position.toFixed(5) + ")";
    if (stars) stars.style.transform = "translate3d(0," + (-22 * position).toFixed(2) + "px,0)";
  }

  function tick(time) {
    frame = 0;
    const elapsed = previousTime ? Math.min(time - previousTime, 50) : 16;
    previousTime = time;
    const gap = target - displayed;
    displayed = Math.abs(gap) < 0.0007 ? target : displayed + gap * (1 - Math.exp(-elapsed / 70));
    paint(displayed);
    if (displayed !== target) frame = requestAnimationFrame(tick);
    else previousTime = 0;
  }

  function onScroll() {
    if (!pinned) return;
    target = clamp((window.scrollY - start) / travel);
    if (!frame && target !== displayed) frame = requestAnimationFrame(tick);
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    active = -1;
    visible = [];
    stars?.style.removeProperty("transform");
    for (const { article, mat, image, caption, copy } of scenes) {
      article.inert = false;
      article.classList.remove("v6-active", "is-journey-visible", "is-journey-incoming");
      mat.style.removeProperty("opacity");
      image.style.removeProperty("transform");
      caption.style.removeProperty("opacity");
      copy.style.removeProperty("opacity");
      copy.style.removeProperty("transform");
    }
  }

  function refresh() {
    const next = wideViewport.matches && !reducedMotion.matches && document.body.dataset.route === "home";
    if (pinned !== next) {
      pinned = next;
      section.classList.toggle("v6-pinned", pinned);
      if (!pinned) reset();
      measure();
      if (pinned) {
        target = displayed = clamp((window.scrollY - start) / travel);
        paint(displayed);
      }
      return;
    }
    measure();
    onScroll();
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      if (!pinned) return;
      measure();
      window.scrollTo({ top: start + travel * (index + 0.5) / scenes.length, behavior: "smooth" });
    });
  });
  window.addEventListener("scroll", onScroll, { passive: true });

  // Prepare the layered photos before the fold reaches the pinned stage.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !pinned) return;
      for (const { image } of scenes) {
        image.loading = "eager";
        image.decode?.().catch(() => {});
      }
      observer.disconnect();
    }, { rootMargin: "420px 0px" });
    observer.observe(section);
  }

  const nav = document.querySelector(".v6-nav");
  function centerActiveNav() {
    const link = nav?.querySelector(".is-active");
    if (!link || nav.scrollWidth <= nav.clientWidth) return;
    const left = link.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
    nav.scrollTo({
      left: Math.max(0, left - (nav.clientWidth - link.offsetWidth) / 2),
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  }

  window.addEventListener("hashchange", () => {
    refresh();
    centerActiveNav();
  });
  window.addEventListener("resize", refresh, { passive: true });
  wideViewport.addEventListener("change", refresh);
  reducedMotion.addEventListener("change", refresh);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(refresh);
    observer.observe(header);
    observer.observe(section);
    if (section.previousElementSibling) observer.observe(section.previousElementSibling);
  }
  refresh();
  centerActiveNav();
})();
