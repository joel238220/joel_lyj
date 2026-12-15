/* Joel's Reverie — navigation, little interactions, and optional generated sound.
 * No build step, network request, or external JavaScript dependency is needed.
 */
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
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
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
    queueDepthUpdate();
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
    if (meta) meta.setAttribute("content", isLight ? "#eef0f7" : "#121721");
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
  });
  // Scroll-driven chapter portals; reduced-motion users see simple static cards.
  const depthSection = $(".depth-story");
  const depthScenes = $$("[data-depth-scene]");
  const depthBar = $("#depth-progress-bar");
  let depthFrame = 0;
  function clamp(n, min=0, max=1) { return Math.min(max, Math.max(min, n)); }
  function updateDepth() {
    depthFrame = 0;
    if (!depthSection || !depthScenes.length || currentRoute !== "home") return;
    const rect = depthSection.getBoundingClientRect();
    const total = Math.max(1, rect.height-window.innerHeight);
    const p = clamp(-rect.top/total);
    const phase = p*depthScenes.length;
    depthScenes.forEach((scene,i)=>{
      const x=phase-i;
      const fadeIn=clamp((x+.16)/.16);
      const fadeOut=clamp((1.1-x)/.26);
      const visible=reducedMotion.matches?1:fadeIn*fadeOut;
      scene.style.opacity=visible.toFixed(3);
      scene.style.transform='none'; // Do not magnify the text or push the whole section offscreen.
      scene.style.zIndex=String(4+i);
      scene.style.pointerEvents=visible>.5&&x<.95?'auto':'none';
      scene.setAttribute('aria-hidden',String(visible<.5));
      const object=scene.querySelector('.depth-object');
      if(object){
        const growth=.94+Math.max(0,Math.min(x,1))*.22+Math.max(0,x-.72)*1.25;
        object.style.transform=`rotate(-6deg) scale(${Math.max(.85,growth).toFixed(3)})`;
        object.style.opacity=String(Math.max(.45,Math.min(1,visible*1.6)));
      }
      const copy=scene.querySelector('.depth-copy');
      if(copy)copy.style.transform=`translateY(${(1-visible)*25}px)`;
      scene.querySelectorAll('a').forEach(a=>{a.tabIndex=visible>.6&&x<.95?0:-1;});
    });
    if(depthBar)depthBar.style.transform=`scaleX(${p.toFixed(4)})`;
  }
  function queueDepthUpdate() {
    if (!depthFrame) depthFrame = requestAnimationFrame(updateDepth);
  }
  // Secondary chapters rise quietly into place while the visitor scrolls.
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const revealTargets = $$("#home-view .editorial-item, #home-view .more-me, #home-view .coffee-interlude, #home-view .hello-inner, #home-view .little-things-strip");
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {threshold:.10,rootMargin:"0px 0px -35px 0px"});
    revealTargets.forEach(target => { target.classList.add("reveal-on-scroll"); revealObserver.observe(target); });
    document.documentElement.classList.add("motion-ready");
  }
  window.addEventListener("scroll", queueDepthUpdate, { passive: true });
  window.addEventListener("resize", queueDepthUpdate, { passive: true });
  reducedMotion.addEventListener?.("change", queueDepthUpdate);
  queueDepthUpdate();

  // A decorative companion to the native cursor. Touch, reduced motion, and
  // normal keyboard focus remain entirely native.
  const cursor = $("#cursor-halo");
  const cursorText = cursor && $("span", cursor);
  let cursorFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let tiltElement = null;

  function pointerEffectsEnabled() {
    return finePointer.matches && !reducedMotion.matches;
  }

  function resetTilt() {
    if (!tiltElement) return;
    tiltElement.style.setProperty("--tilt-x", "0deg");
    tiltElement.style.setProperty("--tilt-y", "0deg");
    tiltElement = null;
  }

  function hideCursor() {
    cursor?.classList.remove("cursor-visible", "cursor-hover", "cursor-label");
    window.cancelAnimationFrame(cursorFrame);
    cursorFrame = 0;
    resetTilt();
  }

  document.addEventListener("pointermove", event => {
    if (!pointerEffectsEnabled() || event.pointerType === "touch") { hideCursor(); return; }
    pointerX = event.clientX;
    pointerY = event.clientY;
    const target = event.target instanceof Element ? event.target : null;
    const nextTilt = target?.closest("[data-tilt]") || null;
    if (nextTilt !== tiltElement) { resetTilt(); tiltElement = nextTilt; }
    if (cursorFrame) return;
    cursorFrame = window.requestAnimationFrame(() => {
      cursorFrame = 0;
      if (!pointerEffectsEnabled()) { hideCursor(); return; }
      if (cursor) {
        cursor.style.left = pointerX + "px";
        cursor.style.top = pointerY + "px";
        cursor.classList.add("cursor-visible");
      }
      if (tiltElement) {
        const rect = tiltElement.getBoundingClientRect();
        if (rect.width && rect.height) {
          const x = Math.max(-0.5, Math.min(0.5, (pointerX - rect.left) / rect.width - 0.5));
          const y = Math.max(-0.5, Math.min(0.5, (pointerY - rect.top) / rect.height - 0.5));
          tiltElement.style.setProperty("--tilt-x", (-y * 6).toFixed(2) + "deg");
          tiltElement.style.setProperty("--tilt-y", (x * 6).toFixed(2) + "deg");
        }
      }
    });
  }, { passive: true });

  document.addEventListener("pointerover", event => {
    if (!cursor || !pointerEffectsEnabled()) return;
    const target = event.target instanceof Element ? event.target : null;
    const label = target?.closest("[data-cursor]")?.dataset.cursor || "";
    const interactive = !!target?.closest('a, button, input, textarea, select, summary, [role="button"]');
    cursor.classList.toggle("cursor-hover", interactive);
    cursor.classList.toggle("cursor-label", !!label);
    if (cursorText) cursorText.textContent = label.slice(0, 24) || "✦";
  }, { passive: true });

  document.addEventListener("pointerleave", hideCursor);
  window.addEventListener("blur", hideCursor);
  [finePointer, reducedMotion].forEach(query => {
    if (typeof query.addEventListener === "function") query.addEventListener("change", hideCursor);
    else if (typeof query.addListener === "function") query.addListener(hideCursor);
  });

  // The sound panel never starts audio. Only the explicit Play button does.
  const ambientPanel = $("#ambient-panel");
  const ambientToggle = $("#sound-toggle");
  const ambientPlay = $("#ambient-play");
  const ambientChoice = $("#sound-choice");
  const ambientVolume = $("#sound-volume");
  const ambientWidget = $(".ambient-widget");
  const moodNames = { rain: "Rain at the window", piano: "Piano in the next room", coffee: "The coffee machine", joel: "Joel at the piano" };
  const recordedAudio = $("#joel-personal-audio");
  let audioContext = null;
  let masterGain = null;
  let audioSession = null;
  let audioGeneration = 0;
  let isStartingAudio = false;
  let suspendTimer = 0;

  function closeAmbientPanel(restoreFocus) {
    if (!ambientPanel || ambientPanel.hidden) return;
    ambientPanel.hidden = true;
    ambientToggle?.setAttribute("aria-expanded", "false");
    if (restoreFocus) ambientToggle?.focus({ preventScroll: true });
  }

  ambientToggle?.addEventListener("click", () => {
    if (!ambientPanel) return;
    ambientPanel.hidden = !ambientPanel.hidden;
    ambientToggle.setAttribute("aria-expanded", String(!ambientPanel.hidden));
    if (!ambientPanel.hidden) ambientChoice?.focus({ preventScroll: true });
  });
  $("#ambient-close")?.addEventListener("click", () => closeAmbientPanel(true));

  function chosenMood() {
    return "joel";
  }

  function volumeLevel() {
    const value = Number(ambientVolume?.value ?? 24);
    return Math.max(0, Math.min(100, Number.isFinite(value) ? value : 24)) / 100 * 0.45;
  }

  function updateAudioUI() {
    const recordedPlaying = !!recordedAudio && !recordedAudio.paused && !recordedAudio.ended;
    const playing = !!audioSession || recordedPlaying;
    const mood = recordedPlaying ? "joel" : (audioSession?.mood || chosenMood());
    ambientWidget?.classList.toggle("is-playing", playing);
    if (ambientPlay) {
      ambientPlay.textContent = isStartingAudio ? "Starting…" : playing ? "Pause" : "Play";
      ambientPlay.disabled = isStartingAudio;
      ambientPlay.setAttribute("aria-pressed", String(playing));
      ambientPlay.setAttribute("aria-busy", String(isStartingAudio));
      ambientPlay.setAttribute("aria-label", (playing ? "Pause " : "Play ") + moodNames[mood].toLowerCase());
    }
    const state = $("#sound-state");
    const label = $("#sound-toggle-label");
    if (state) state.textContent = playing ? "ON" : "OFF";
    if (label) label.textContent = playing ? "Joel at the piano" : "a little piano from me";
  }

  function trackNode(session, node, source = false) {
    session.nodes.add(node);
    if (source) session.sources.add(node);
    return node;
  }

  function disconnectNode(node) {
    try { node.disconnect(); } catch (_) { /* Already-disconnected nodes need no action. */ }
  }

  function noiseBuffer(context, brown) {
    const length = Math.floor(context.sampleRate * 6);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const samples = buffer.getChannelData(0);
    let previous = 0;
    const edge = Math.floor(context.sampleRate * 0.008);
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      previous = (previous + 0.02 * white) / 1.02;
      const noise = brown ? previous * 3.2 + white * 0.06 : white;
      const fade = Math.min(1, i / edge, (length - 1 - i) / edge);
      samples[i] = noise * fade;
    }
    return buffer;
  }

  function createNoise(session) {
    const context = session.context;
    const source = trackNode(session, context.createBufferSource(), true);
    const filter = trackNode(session, context.createBiquadFilter());
    const gain = trackNode(session, context.createGain());
    const coffee = session.mood === "coffee";
    source.buffer = noiseBuffer(context, !coffee);
    source.loop = true;
    filter.type = coffee ? "bandpass" : "lowpass";
    filter.frequency.value = coffee ? 1400 : 1600;
    filter.Q.value = coffee ? 0.55 : 0.35;
    gain.gain.value = coffee ? 0.32 : 0.7;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(session.bus);
    if (coffee) {
      const breath = trackNode(session, context.createOscillator(), true);
      const depth = trackNode(session, context.createGain());
      breath.type = "sine";
      breath.frequency.value = 0.13;
      depth.gain.value = 0.075;
      breath.connect(depth);
      depth.connect(gain.gain);
      breath.start();
    }
    source.start();
  }

  function pianoNote(session, frequency, start, duration, pan) {
    const context = session.context;
    const oscillator = trackNode(session, context.createOscillator(), true);
    const envelope = trackNode(session, context.createGain());
    const filter = trackNode(session, context.createBiquadFilter());
    const panner = typeof context.createStereoPanner === "function" ? trackNode(session, context.createStereoPanner()) : null;
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, start);
    filter.type = "lowpass";
    filter.frequency.value = 1150;
    filter.Q.value = 0.3;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(0.21, start + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(filter);
    if (panner) {
      panner.pan.value = pan;
      filter.connect(panner);
      panner.connect(session.bus);
    } else filter.connect(session.bus);
    oscillator.onended = () => {
      session.sources.delete(oscillator);
      [oscillator, envelope, filter, panner].filter(Boolean).forEach(node => {
        disconnectNode(node);
        session.nodes.delete(node);
      });
    };
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function createPiano(session) {
    // A small original sequence of generic chords; no recording or song sample.
    const chords = [
      [130.81, 164.81, 196.00, 246.94],
      [110.00, 130.81, 164.81, 196.00],
      [87.31, 130.81, 174.61, 220.00],
      [98.00, 146.83, 196.00, 246.94]
    ];
    let chord = 0;
    const playChord = () => {
      if (session.cancelled) return;
      const start = session.context.currentTime + 0.04;
      chords[chord % chords.length].forEach((frequency, index) => {
        pianoNote(session, frequency, start + index * 0.32, 5.5, (index - 1.5) * 0.13);
      });
      chord += 1;
    };
    playChord();
    session.interval = window.setInterval(playChord, 7200);
  }

  function stopAudio(immediate = false) {
    audioGeneration += 1;
    if (recordedAudio) {recordedAudio.pause();recordedAudio.currentTime = 0;}
    const session = audioSession;
    audioSession = null;
    isStartingAudio = false;
    window.clearTimeout(suspendTimer);
    if (session) {
      session.cancelled = true;
      window.clearInterval(session.interval);
      const time = session.context.currentTime;
      try {
        session.bus.gain.cancelScheduledValues(time);
        session.bus.gain.setTargetAtTime(0, time, immediate ? 0.001 : 0.035);
      } catch (_) { /* A closed AudioContext is already silent. */ }
      session.sources.forEach(source => {
        try { source.stop(immediate ? time : time + 0.16); } catch (_) { /* A note may have ended naturally. */ }
      });
      const dispose = () => {
        session.nodes.forEach(disconnectNode);
        session.nodes.clear();
        session.sources.clear();
      };
      if (immediate) dispose();
      else window.setTimeout(dispose, 190);
    }
    if (!immediate && audioContext && audioContext.state === "running") {
      suspendTimer = window.setTimeout(() => {
        if (!audioSession && !isStartingAudio && audioContext?.state === "running") audioContext.suspend().catch(() => {});
      }, 240);
    }
    updateAudioUI();
  }

  async function startAudio() {
    if (audioSession || isStartingAudio) return;
    if (chosenMood() === "joel") {
      if (!recordedAudio) { toast("The piano recording isn’t available in this copy.");return; }
      recordedAudio.volume = Math.min(1, volumeLevel() * 1.8);
      try { await recordedAudio.play(); }
      catch (_) { toast("This browser couldn't play the recording. Try again after clicking Play."); }
      updateAudioUI();return;
    }
    const generation = ++audioGeneration;
    isStartingAudio = true;
    window.clearTimeout(suspendTimer);
    updateAudioUI();
    let pendingSession = null;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("Audio is not supported in this browser");
      if (!audioContext || audioContext.state === "closed") {
        audioContext = new AudioContextClass();
        masterGain = audioContext.createGain();
        masterGain.gain.value = volumeLevel();
        masterGain.connect(audioContext.destination);
      }
      const context = audioContext;
      if (context.state !== "running") await context.resume();
      if (generation !== audioGeneration) return;
      if (context.state !== "running") throw new Error("Audio could not start");
      masterGain.gain.setTargetAtTime(volumeLevel(), context.currentTime, 0.04);
      const bus = context.createGain();
      bus.gain.setValueAtTime(0, context.currentTime);
      bus.gain.linearRampToValueAtTime(1, context.currentTime + 0.35);
      bus.connect(masterGain);
      pendingSession = { context, bus, mood: chosenMood(), nodes: new Set([bus]), sources: new Set(), interval: 0, cancelled: false };
      if (pendingSession.mood === "piano") createPiano(pendingSession);
      else createNoise(pendingSession);
      audioSession = pendingSession;
    } catch (_) {
      if (pendingSession) {
        pendingSession.cancelled = true;
        window.clearInterval(pendingSession.interval);
        pendingSession.sources.forEach(source => { try { source.stop(); } catch (_) {} });
        pendingSession.nodes.forEach(disconnectNode);
      }
      audioSession = null;
      toast("The sound couldn’t start. Try Play again, or use another browser.");
    } finally {
      if (generation === audioGeneration) isStartingAudio = false;
      updateAudioUI();
    }
  }

  ambientPlay?.addEventListener("click", () => {
    if (audioSession || (recordedAudio && !recordedAudio.paused)) stopAudio();
    else startAudio();
  });
  ambientChoice?.addEventListener("change", () => {
    const wasPlaying = !!audioSession || (recordedAudio && !recordedAudio.paused);
    if (audioSession || isStartingAudio || (recordedAudio && !recordedAudio.paused)) stopAudio();
    updateAudioUI();
    if (wasPlaying) toast("A new mood. Press Play when you’re ready.");
  });
  ambientVolume?.addEventListener("input", () => {
    if (masterGain && audioContext?.state !== "closed") masterGain.gain.setTargetAtTime(volumeLevel(), audioContext.currentTime, 0.035);
    if (recordedAudio) recordedAudio.volume = Math.min(1, volumeLevel() * 1.8);
  });

  recordedAudio?.addEventListener("ended", updateAudioUI);
  document.querySelectorAll("[data-live-age]").forEach(el => {el.textContent = String(window.SITE_CONTENT?.profile?.age ?? '');});
  window.addEventListener("pagehide", () => {
    hideCursor();
    window.clearTimeout(toastTimer);
    window.clearTimeout(suspendTimer);
    stopAudio(true);
    if (audioContext && audioContext.state !== "closed") audioContext.close().catch(() => {});
    audioContext = null;
    masterGain = null;
  });

  syncTheme();
  updateAudioUI();
  renderRoute(true);
})();