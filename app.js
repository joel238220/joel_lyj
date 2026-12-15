/* Site navigation, dialogs and piano playback for Joel’s Reverie. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const content = window.SITE_CONTENT || {};
  const homeView = $("#home-view");
  const pageView = $("#page-view");
  const exploreDialog = $("#explore-dialog");
  const detailDialog = $("#detail-dialog");
  const searchDialog = $("#search-dialog");
  const searchInput = $("#site-search");
  const searchResults = $("#search-results");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const routeInfo = {
    home: { title: "Stay a little.", label: "The front door", description: "Home, an introduction, and all the little things.", keywords: "hello welcome home" },
    about: { title: "A little more me", label: "A little more me", description: "The person behind the playlists: an introduction.", keywords: "about biography hobbies personality photo" },
    books: { title: "Emotionally bookmarked", label: "Emotionally bookmarked", description: "Books, favourite lines, ratings, and lingering thoughts.", keywords: "books reading bookshelf quote recommendation review" },
    travel: { title: "Elsewhere, briefly", label: "Elsewhere, briefly", description: "The travel map and a scrapbook of little moments.", keywords: "travel map places country city photographs photo album scrapbook" },
    timeline: { title: "A plot in progress", label: "A plot in progress", description: "Life's chapters, detours, and turning points.", keywords: "timeline life milestones dates history" },

    playlists: { title: "On repeat, with feeling", label: "On repeat, with feeling", description: "Playlists, favourite songs, and music recommendations.", keywords: "music spotify playlists songs cpop genres soundtrack" },
    coffee: { title: "The usual, please", label: "The usual, please", description: "Mocha, coffee beans, and the story of a favourite shop.", keywords: "coffee mocha beans thailand sister brew café cafe" },
    guestbook: { title: "Glad you dropped by", label: "Glad you dropped by", description: "Leave a little hello in the guestbook.", keywords: "guestbook notes message sign hello" }
  };

  let currentRoute = "";
  let toastTimer = 0;
  let focusFrame = 0;

  function toast(message) {
    const element = $("#toast");
    if (!element) return;
    window.clearTimeout(toastTimer);
    element.textContent = String(message ?? "");
    element.hidden = false;
    toastTimer = window.setTimeout(() => { element.hidden = true; }, 4200);
  }

  function syncModalState() {
    const hasModal = !!$("dialog[open]");
    document.body.classList.toggle("has-modal", hasModal);
    $$('[data-open-menu]').forEach(button => button.setAttribute("aria-expanded", String(!!exploreDialog?.open)));
  }

  function closeDialog(target = detailDialog) {
    const dialog = typeof target === "string" ? document.getElementById(target) : target;
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    syncModalState();
  }

  function closeAllDialogs() {
    $$("dialog[open]").forEach(closeDialog);
  }

  function showDialog(dialog) {
    if (!dialog) return;
    if (dialog.open) return;
    closeAllDialogs();
    closeAmbientPanel(false);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    syncModalState();
  }

  function openDialog(title, htmlString) {
    // The title is always text. HTML is supplied only by the site's own escaped
    // templates; never pass raw visitor input as htmlString.
    const titleElement = $("#detail-title");
    const bodyElement = $("#detail-content");
    if (!titleElement || !bodyElement) return;
    titleElement.textContent = String(title ?? "A closer look");
    bodyElement.innerHTML = String(htmlString ?? "");
    showDialog(detailDialog);
    return detailDialog;
  }

  window.SiteUI = Object.freeze({ openDialog, closeDialog, toast });

  $$("dialog").forEach(dialog => {
    dialog.addEventListener("close", syncModalState);
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog(dialog);
    });
  });

  function normalizeRoute(value) {
    const cleaned = String(value ?? "").replace(/^#/, "").replace(/^\/+|\/+$/g, "");
    const route = cleaned === "stories" ? "timeline" : (cleaned || "home");
    return Object.prototype.hasOwnProperty.call(routeInfo, route) ? route : null;
  }

  function routeHref(route) {
    return route === "home" ? "#/" : "#/" + route;
  }

  function topOfPage(smooth = false) {
    window.scrollTo({ top: 0, left: 0, behavior: smooth && !reducedMotion.matches ? "smooth" : "instant" });
  }

  function focusPageHeading() {
    window.cancelAnimationFrame(focusFrame);
    focusFrame = window.requestAnimationFrame(() => {
      const visiblePage = currentRoute === "home" ? homeView : pageView;
      const heading = visiblePage && $("h1", visiblePage);
      if (!heading) return;
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    });
  }

  function syncNavigation(route) {
    $$('[data-nav]').forEach(link => {
      const active = link.dataset.nav === route;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    $$('.explore-links a').forEach(link => {
      const active = normalizeRoute(link.getAttribute("href")) === route;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function renderRoute(initial = false) {
    // The skip link names an element, not a room in the hash router.
    if (window.location.hash === "#main-content") return;
    let route = normalizeRoute(window.location.hash);
    if (!route) {
      route = "home";
      try { window.history.replaceState(null, "", "#/"); }
      catch (_) { window.location.hash = "#/"; }
      toast("That room isn’t here yet. Back to the front door.");
    }
    closeAllDialogs();
    closeAmbientPanel(false);
    currentRoute = route;
    document.body.dataset.route = route;
    if (homeView) homeView.hidden = route !== "home";
    if (pageView) {
      pageView.hidden = route === "home";
      if (route === "home") pageView.innerHTML = "";
      else {
        try {
          if (!window.AfterHoursPages || typeof window.AfterHoursPages.render !== "function") throw new Error("Page renderer unavailable");
          pageView.innerHTML = window.AfterHoursPages.render(route);
          if (typeof window.AfterHoursPages.mount === "function") window.AfterHoursPages.mount(route);
        } catch (_) {
          pageView.innerHTML = '<section class="page-width inner-page"><p class="eyebrow">A LITTLE INTERRUPTION</p><h1>This room needs a moment.</h1><p>Try opening it again, or head back to the front door.</p><a class="text-link" href="#/">Back to hello</a></section>';
        }
      }
    }
    document.title = route === "home" ? "joel's rêverie. — looks like our stars aligned." : routeInfo[route].title + " — joel's rêverie.";
    syncNavigation(route);
    closeHobbies();
    topOfPage();
    if (!initial) focusPageHeading();
  }

  window.addEventListener("hashchange", () => renderRoute(false));

  function syncTheme() {
    const isLight = document.documentElement.dataset.theme === "light";
    document.documentElement.dataset.theme = isLight ? "light" : "dark";
    $$("[data-theme-button], .theme-toggle").forEach(button => {
      button.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
      button.setAttribute("title", isLight ? "Lights low" : "Lights up");
      button.setAttribute("aria-pressed", String(isLight));
    });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isLight ? "#f4efe6" : "#161b29");
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { window.localStorage.setItem("joel-reverie-theme", next); } catch (_) { /* Private browsers may disable storage. */ }
    syncTheme();
  }

  const foldText = value => String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function searchableItems() {
    const pages = Object.entries(routeInfo).map(([route, item]) => ({
      route, title: item.label, description: item.description, keywords: item.keywords
    }));
    let additional = [];
    try {
      const result = window.AfterHoursPages?.searchItems?.();
      if (Array.isArray(result)) additional = result;
    } catch (_) { /* The core page index still works if optional content is absent. */ }
    const seen = new Set();
    return pages.concat(additional).filter(item => item && typeof item === "object").map(item => ({
      route: normalizeRoute(item.route), title: String(item.title || "A little thing"),
      description: String(item.description || ""), keywords: String(item.keywords || "")
    })).filter(item => {
      if (!item.route) return false;
      const key = item.route + ":" + foldText(item.title);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function renderSearch() {
    if (!searchResults || !searchInput) return;
    const query = foldText(searchInput.value.trim());
    const tokens = query.split(/\s+/).filter(Boolean);
    let results = searchableItems();
    if (tokens.length) {
      results = results.map(item => {
        const title = foldText(item.title);
        const text = title + " " + foldText(item.description) + " " + foldText(item.keywords);
        return { ...item, matches: tokens.every(token => text.includes(token)), score: (title.includes(query) ? 10 : 0) + tokens.filter(token => title.includes(token)).length };
      }).filter(item => item.matches).sort((a, b) => b.score - a.score).slice(0, 20);
    } else results = results.filter(item => item.route !== "home").slice(0, 6);
    if (!results.length) {
      searchResults.innerHTML = '<p class="search-empty">Nothing here yet. Try another word, like <strong>books</strong>, <strong>coffee</strong>, or <strong>music</strong>.</p>';
      return;
    }
    const heading = tokens.length ? results.length + (results.length === 1 ? " little thing found" : " little things found") : "A few places to start";
    searchResults.innerHTML = '<p class="search-kicker">' + heading + '</p>' + results.map(item =>
      '<a class="search-result" href="' + routeHref(item.route) + '"><strong>' + escapeHTML(item.title) + '</strong><span>' + escapeHTML(item.description) + '</span></a>'
    ).join("");
  }

  function openSearch() {
    showDialog(searchDialog);
    renderSearch();
    window.requestAnimationFrame(() => { searchInput?.focus(); searchInput?.select(); });
  }

  searchInput?.addEventListener("input", renderSearch);
  $("#search-open")?.addEventListener("click", openSearch);

  function openSocial(platform) {
    if (! ["instagram", "linkedin", "lekondo"].includes(platform)) return;
    const label = {instagram:"Instagram", linkedin:"LinkedIn", lekondo:"Lekondo"}[platform];
    const raw = content.profile?.[platform];
    let url = null;
    try {
      if (typeof raw === "string" && raw.trim()) {
        const candidate = new URL(raw.trim());
        if (candidate.protocol === "https:" && !candidate.username && !candidate.password) url = candidate;
      }
    } catch (_) { /* Missing or unfinished profile links open the preview note below. */ }
    if (url) {
      window.open(url.href, "_blank", "noopener,noreferrer");
      return;
    }
    openDialog("This little doorway is waiting.", '<p>The ' + label + ' link hasn’t moved in yet. Once you send your public profile, this will take visitors straight there.</p><p class="muted">A real person, a real link. Coming soon.</p>');
  }

  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const close = target.closest("[data-close-dialog]");
    if (close) { closeDialog(close.closest("dialog")); return; }
    if (target.closest("[data-open-menu]")) { showDialog(exploreDialog); return; }
    if (target.closest("#hobbies-trigger")) {
      const wrapper = $("#nav-hobbies");
      const open = !wrapper?.classList.contains("is-open");
      wrapper?.classList.toggle("is-open", open);
      $("#hobbies-trigger")?.setAttribute("aria-expanded", String(open));
      return;
    }
    if (target.closest("[data-theme-button]")) { toggleTheme(); return; }
    const social = target.closest("[data-social]");
    if (social) { openSocial(social.dataset.social); return; }
    const scroll = target.closest("[data-scroll]");
    if (scroll) {
      const destination = document.getElementById(scroll.dataset.scroll);
      if (event.detail === 0) destination?.querySelector("h2[tabindex]")?.focus({ preventScroll: true });
      destination?.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth", block: "start" });
      return;
    }
    if (target.closest("[data-top]")) { topOfPage(true); return; }
    const skip = target.closest('a[href="#main-content"]');
    if (skip) {
      event.preventDefault();
      $("#main-content")?.focus({ preventScroll: true });
      $("#main-content")?.scrollIntoView({ behavior: "instant", block: "start" });
      return;
    }
    const link = target.closest('a[href^="#/"]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
      closeAllDialogs();
      const destination = normalizeRoute(link.getAttribute("href"));
      if (destination === currentRoute) {
        event.preventDefault();
        topOfPage();
        focusPageHeading();
      }
    }
  });

  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
    } else if (event.key === "Escape" && !$("dialog[open]")) {
      closeHobbies();
      closeAmbientPanel(true);
    }
  });

  // The hobbies menu works with a mouse, keyboard or touch.
  const hobbiesMenu = $("#nav-hobbies");
  function closeHobbies() {
    hobbiesMenu?.classList.remove("is-open");
    hobbiesMenu?.classList.add("suppress-hover");
    $("#hobbies-trigger")?.setAttribute("aria-expanded", "false");
  }
  hobbiesMenu?.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
      hobbiesMenu.classList.remove("suppress-hover");
      hobbiesMenu.classList.add("is-open");
      $("#hobbies-trigger")?.setAttribute("aria-expanded", "true");
    }
  });
  hobbiesMenu?.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
      closeHobbies();
      hobbiesMenu.classList.remove("suppress-hover");
    }
  });
  hobbiesMenu?.addEventListener("focusin", () => hobbiesMenu.classList.remove("suppress-hover"));
  document.addEventListener("pointerdown", event => {
    if (!event.target.closest("#nav-hobbies")) closeHobbies();
    if (!event.target.closest(".ambient-widget")) closeAmbientPanel(false);
  });
  // Give below-the-fold photographs a brief entrance without hiding their links.
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("photo-arrived");
        observer.unobserve(target);
      });
    }, { threshold: 0.18 });
    $$(".home-index-card, .home-roll-card").forEach(target => observer.observe(target));
  }

  const ambientPanel = $("#ambient-panel");
  const ambientToggle = $("#sound-toggle");
  const ambientPlay = $("#ambient-play");
  const ambientVolume = $("#sound-volume");
  const ambientWidget = $(".ambient-widget");
  const recordedAudio = $("#joel-personal-audio");
  let startingAudio = false;

  function closeAmbientPanel(restoreFocus) {
    if (!ambientPanel || ambientPanel.hidden) return;
    ambientPanel.hidden = true;
    ambientToggle?.setAttribute("aria-expanded", "false");
    if (restoreFocus) ambientToggle?.focus({ preventScroll: true });
  }

  ambientToggle?.addEventListener("click", () => {
    if (!ambientPanel) return;
    if (!ambientPanel.hidden) {
      closeAmbientPanel(true);
      return;
    }
    ambientPanel.hidden = false;
    ambientToggle.setAttribute("aria-expanded", "true");
    ambientPlay?.focus({ preventScroll: true });
  });
  $("#ambient-close")?.addEventListener("click", () => closeAmbientPanel(true));

  function updateAudioUI() {
    const playing = Boolean(recordedAudio && !recordedAudio.paused && !recordedAudio.ended);
    ambientWidget?.classList.toggle("is-playing", playing);
    ambientToggle?.setAttribute("aria-label", playing ? "Piano player, playing" : "Piano player");
    if (ambientPlay) {
      ambientPlay.textContent = startingAudio ? "Starting…" : playing ? "Pause" : "Play";
      ambientPlay.setAttribute("aria-busy", String(startingAudio));
      ambientPlay.setAttribute("aria-label", playing ? "Pause piano recording" : "Play piano recording");
    }
  }

  function updateVolume() {
    if (recordedAudio) recordedAudio.volume = Number(ambientVolume?.value ?? 24) / 100 * .81;
  }

  ambientPlay?.addEventListener("click", async () => {
    if (!recordedAudio || startingAudio) return;
    if (!recordedAudio.paused) {
      recordedAudio.pause();
      return;
    }
    updateVolume();
    startingAudio = true;
    updateAudioUI();
    try {
      await recordedAudio.play();
    } catch (error) {
      if (error.name !== "AbortError") toast("The piano recording couldn’t play. Try pressing Play again.");
    } finally {
      startingAudio = false;
      updateAudioUI();
    }
  });

  ambientVolume?.addEventListener("input", updateVolume);
  for (const event of ["play", "pause", "ended"]) recordedAudio?.addEventListener(event, updateAudioUI);

  detailDialog?.addEventListener("play", event => {
    recordedAudio?.pause();
    $$("video, audio", detailDialog).forEach(media => {
      if (media !== event.target) media.pause();
    });
  }, { capture: true });
  detailDialog?.addEventListener("close", () => {
    if (!detailDialog.open) $$("video, audio", detailDialog).forEach(media => media.pause());
  });
  detailDialog?.addEventListener("toggle", ({ target }) => {
    if (target instanceof HTMLDetailsElement && !target.open) {
      $$("video, audio", target).forEach(media => media.pause());
    }
  }, { capture: true });

  $$("[data-live-age]").forEach(element => {
    element.textContent = String(content.profile?.age ?? "");
  });
  window.addEventListener("pagehide", () => {
    window.clearTimeout(toastTimer);
    recordedAudio?.pause();
  });

  syncTheme();
  updateAudioUI();
  renderRoute(true);
})();