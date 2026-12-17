/* Native scrolling for browsing and a single transform for the automatic current. */
(() => {
  "use strict";

  function bindDrag(viewport, signal, callbacks = {}) {
    let drag;
    let suppressClick = false;
    const listen = (event, handler, options) => viewport.addEventListener(event, handler, {...options, signal});

    listen("pointerdown", event => {
      if (event.button !== 0 || event.pointerType === "touch") return;
      suppressClick = false;
      drag = {id: event.pointerId, x: event.clientX, left: viewport.scrollLeft};
    });
    listen("pointermove", event => {
      if (!drag || drag.id !== event.pointerId) return;
      const distance = event.clientX - drag.x;
      if (!drag.moved && Math.abs(distance) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        callbacks.start?.();
        // The current may have moved since pointerdown. Rebase after freezing.
        drag.left = viewport.scrollLeft;
        viewport.classList.add("is-dragging");
        viewport.setPointerCapture(event.pointerId);
      }
      viewport.scrollLeft = drag.left - distance;
    });
    function end(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = !!drag.moved;
      suppressClick = moved;
      drag = null;
      viewport.classList.remove("is-dragging");
      if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
      if (moved) callbacks.end?.();
    }
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) listen(event, end);
    listen("pointerleave", event => {
      if (!drag?.moved) end(event);
    });
    listen("click", event => {
      if (!suppressClick || !event.detail) return;
      suppressClick = false;
      event.stopPropagation();
      event.preventDefault();
    }, {capture: true});
  }

  function riverArt(width, height) {
    // Each wave completes a whole number of cycles as the strip loops.
    const cycles = Math.max(1, Math.round(width / 850));
    const segments = Math.max(36, Math.ceil(width / 38));
    function wave(level, amplitude, phase, reverse = false) {
      const points = Array.from({length: segments + 1}, (_, index) => {
        const fraction = (reverse ? segments - index : index) / segments;
        const rad = fraction * Math.PI * 2 * cycles;
        const y = height * level + amplitude * Math.sin(rad + phase) +
          amplitude * .3 * Math.sin(2 * rad + phase * .6);
        return (fraction * width).toFixed(2) + " " + y.toFixed(2);
      });
      return points.join("L");
    }
    const bed = `M${wave(.1, 16, .6)}L${wave(.91, 19, 1.8, true)}Z`;
    const shallows = `M${wave(.23, 12, 1)}L${wave(.72, 15, 2.4, true)}Z`;
    const currents = [.19, .34, .51, .65, .79].map((level, index) =>
      `<path class="v12-current" d="M${wave(level, 10 + index % 3 * 3, index * .83)}"/>`
    ).join("");
    const foam = Array.from({length: Math.floor(width / 56)}, (_, index) => {
      const x = 14 + index * 56 + (index * 47 % 34);
      const y = height * (.20 + (index * 137 % 59) / 100);
      return `<circle class="v12-foam" cx="${x}" cy="${y.toFixed(1)}" r="${index % 4 === 0 ? 2 : 1.15}"/>`;
    }).join("");
    return `<svg class="v12-river-art" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path class="v12-river-bed" d="${bed}"/><path class="v12-river-shallow" d="${shallows}"/>${currents}${foam}
    </svg>`;
  }

  let unmount;
  let playPreference;

  function mount(root) {
    if (!root || root.dataset.riverMounted) return;
    unmount?.();

    const viewport = root.querySelector(".v9-story-viewport");
    const track = viewport?.querySelector(".v9-story-track");
    const original = track?.querySelector(".v9-story-set");
    const pause = root.querySelector("[data-v9-pause]");
    if (!original?.children.length || !pause) return;
    root.dataset.riverMounted = "true";

    const controller = new AbortController();
    const {signal} = controller;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const desktopPointer = matchMedia("(hover: hover) and (pointer: fine)");
    const canAnimate = typeof track.animate === "function";
    // Clone only for the loop. The original remains the only keyboard stop for each story.
    const copy = original.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("button").forEach(button => { button.tabIndex = -1; });
    copy.addEventListener("pointerdown", event => {
      if (event.pointerType === "mouse") event.preventDefault();
    });

    let running;
    let visible = !("IntersectionObserver" in window);
    let dragging = false;
    let touching = false;
    let animation;
    let period = 0;
    let duration = 0;
    let resumeTimer = 0;
    let artWidth = 0;
    let artHeight = 0;
    const floaters = "IntersectionObserver" in window && new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle("is-on-screen", entry.isIntersecting);
    }, {root: viewport, threshold: .12});
    for (const story of original.querySelectorAll(".v9-story-object")) floaters?.observe?.(story);

    function updateArt() {
      const width = original.getBoundingClientRect().width;
      const height = original.clientHeight;
      if (!width || !height || width === artWidth && height === artHeight) return;
      artWidth = width;
      artHeight = height;
      const art = riverArt(width, height);
      for (const set of [original, copy]) {
        set.querySelector(".v12-river-art")?.remove();
        set.insertAdjacentHTML("afterbegin", art);
      }
    }

    function removeCopy() {
      for (const story of copy.querySelectorAll(".v9-story-object")) floaters?.unobserve?.(story);
      copy.remove();
    }

    function freeze() {
      if (!animation) return;
      const offset = (Number(animation.currentTime) % duration) / duration * period;
      animation.cancel();
      animation = null;
      root.classList.remove("is-flowing");
      viewport.scrollLeft = offset;
    }

    function sync() {
      const focused = root.contains(document.activeElement) && document.activeElement.matches(":focus-visible");
      const canMove = running && visible && !dragging && !touching && !focused &&
        !document.hidden && !document.body.classList.contains("has-modal") && !resumeTimer;
      if (!canMove) {
        freeze();
        return;
      }
      const width = original.getBoundingClientRect().width;
      if (width <= viewport.clientWidth) {
        freeze();
        removeCopy();
        return;
      }
      if (animation && Math.abs(width - period) < .5) return;
      freeze();
      period = width;
      duration = period / .025; // CSS pixels per millisecond.
      if (!copy.isConnected) {
        track.append(copy);
        for (const story of copy.querySelectorAll(".v9-story-object")) floaters?.observe?.(story);
      }

      const offset = viewport.scrollLeft % period;
      viewport.scrollLeft = 0;
      animation = track.animate(
        [{transform: "translateX(0)"}, {transform: `translateX(-${period}px)`}],
        {duration, iterations: Infinity}
      );
      animation.currentTime = offset / period * duration;
      root.classList.add("is-flowing");
    }

    function waitForInput(delay = 1000) {
      clearTimeout(resumeTimer);
      if (!running) return;
      freeze();
      resumeTimer = window.setTimeout(() => {
        resumeTimer = 0;
        sync();
      }, delay);
    }

    function syncPause() {
      pause.hidden = !canAnimate || motion.matches;
      pause.textContent = running ? "Pause current" : "Let it flow";
      pause.setAttribute("aria-label", running ? "Pause the story river" : "Play the story river");
    }

    function step(direction) {
      waitForInput();
      viewport.scrollBy({
        left: direction * Math.max(145, viewport.clientWidth * .72),
        behavior: motion.matches ? "instant" : "smooth"
      });
    }

    function updatePlayState() {
      running = canAnimate && !motion.matches && (playPreference ?? desktopPointer.matches);
      clearTimeout(resumeTimer);
      resumeTimer = 0;
      syncPause();
      sync();
      if (!running && copy.isConnected) {
        if (period && viewport.scrollLeft >= period) viewport.scrollLeft %= period;
        removeCopy();
      }
    }

    pause.addEventListener("click", () => {
      playPreference = !running;
      updatePlayState();
    }, {signal});
    root.querySelectorAll("[data-v9-direction]").forEach(button => {
      button.addEventListener("click", () => step(Number(button.dataset.v9Direction)), {signal});
    });
    viewport.addEventListener("keydown", event => {
      if (event.target !== viewport || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }, {signal});
    viewport.addEventListener("pointerdown", event => {
      if (event.pointerType !== "touch") return;
      touching = true;
      sync();
    }, {signal});
    function endTouch(event) {
      if (event.pointerType !== "touch") return;
      touching = false;
      waitForInput();
    }
    viewport.addEventListener("pointerup", endTouch, {signal});
    viewport.addEventListener("pointercancel", endTouch, {signal});
    viewport.addEventListener("wheel", () => waitForInput(), {passive: true, signal});
    viewport.addEventListener("scroll", () => {
      if (!animation && !dragging && !touching) waitForInput();
    }, {passive: true, signal});
    root.addEventListener("focusin", event => {
      sync();
      const card = event.target.closest(".v9-story-object");
      if (card && card.matches(":focus-visible")) {
        card.scrollIntoView({block: "nearest", inline: "nearest", behavior: "instant"});
      }
    }, {signal});
    root.addEventListener("focusout", () => queueMicrotask(() => {
      if (!signal.aborted) sync();
    }), {signal});
    document.addEventListener("visibilitychange", sync, {signal});
    motion.addEventListener("change", updatePlayState, {signal});
    desktopPointer.addEventListener("change", updatePlayState, {signal});

    bindDrag(viewport, signal, {
      start() {
        dragging = true;
        sync();
      },
      end() {
        dragging = false;
        waitForInput();
      }
    });

    const intersection = "IntersectionObserver" in window && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {threshold: .05});
    intersection?.observe?.(viewport);
    const resize = "ResizeObserver" in window && new ResizeObserver(() => {
      updateArt();
      sync();
    });
    resize?.observe?.(original);
    resize?.observe?.(viewport);
    const lifecycle = new MutationObserver(() => {
      if (root.isConnected) sync();
      else unmount?.();
    });
    lifecycle.observe(document.body, {attributes: true, attributeFilter: ["class"]});
    lifecycle.observe(root.parentElement, {childList: true, subtree: true});

    unmount = () => {
      controller.abort();
      animation?.cancel();
      clearTimeout(resumeTimer);
      intersection?.disconnect?.();
      resize?.disconnect?.();
      floaters?.disconnect?.();
      lifecycle.disconnect();
      delete root.dataset.riverMounted;
      unmount = null;
    };

    updateArt();
    updatePlayState();
  }

  window.ReverieStoryRail = {mount, bindDrag};
})();

