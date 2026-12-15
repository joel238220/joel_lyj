/* Native scrolling for browsing and a single transform for the automatic current. */
(() => {
  "use strict";

  function bindDrag(viewport, signal) {
    let drag;
    let suppressClick = false;
    const listen = (event, handler, options) => viewport.addEventListener(event, handler, {...options, signal});

    listen("pointerdown", event => {
      if (event.button !== 0 || event.pointerType === "touch") return;
      suppressClick = false;
      drag = {id: event.pointerId, x: event.clientX, left: viewport.scrollLeft};
    });
    listen("pointermove", event => {
      if (drag?.id !== event.pointerId) return;
      const distance = event.clientX - drag.x;
      if (!drag.moved && Math.abs(distance) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        viewport.classList.add("is-dragging");
        viewport.setPointerCapture(event.pointerId);
      }
      viewport.scrollLeft = drag.left - distance;
    });
    function end(event) {
      if (drag?.id !== event.pointerId) return;
      suppressClick = !!drag.moved;
      drag = null;
      viewport.classList.remove("is-dragging");
      if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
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
    let hovering = false;
    let touching = false;
    let animation;
    let period = 0;
    let duration = 0;
    let resumeTimer = 0;

    function freeze() {
      if (!animation) return;
      const offset = (Number(animation.currentTime) % duration) / duration * period;
      animation.cancel();
      animation = null;
      viewport.scrollLeft = offset;
    }

    function sync() {
      const focused = root.contains(document.activeElement) && document.activeElement.matches(":focus-visible");
      const canMove = running && visible && !hovering && !touching && !focused &&
        !document.hidden && !document.body.classList.contains("has-modal") && !resumeTimer;
      if (!canMove) {
        freeze();
        return;
      }
      const width = original.getBoundingClientRect().width;
      if (width <= viewport.clientWidth) {
        freeze();
        copy.remove();
        return;
      }
      if (animation && Math.abs(width - period) < .5) return;
      freeze();
      period = width;
      duration = period / .025; // CSS pixels per millisecond.
      if (!copy.isConnected) track.append(copy);

      const offset = viewport.scrollLeft % period;
      viewport.scrollLeft = 0;
      animation = track.animate(
        [{transform: "translateX(0)"}, {transform: `translateX(-${period}px)`}],
        {duration, iterations: Infinity}
      );
      animation.currentTime = offset / period * duration;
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
      pause.textContent = running ? "Pause" : "Play";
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
        copy.remove();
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
    viewport.addEventListener("pointerenter", event => {
      hovering = event.pointerType !== "touch";
      sync();
    }, {signal});
    viewport.addEventListener("pointerleave", () => {
      hovering = false;
      sync();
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
      if (!animation) waitForInput();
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

    bindDrag(viewport, signal);

    const intersection = "IntersectionObserver" in window && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {threshold: .05});
    intersection?.observe?.(viewport);
    const resize = "ResizeObserver" in window && new ResizeObserver(sync);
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
      lifecycle.disconnect();
      delete root.dataset.riverMounted;
      unmount = null;
    };

    updatePlayState();
  }

  window.ReverieStoryRail = {mount, bindDrag};
})();
