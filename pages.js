/* Inner pages for joel's rêverie. */
(function () {
  "use strict";

  const content = window.SITE_CONTENT;
  const guestKey = "after-hours-guestbook-v1";
  const songKey = "after-hours-song-suggestions-v1";
  const memory = Object.create(null);
  const state = {
    bookFilter: "all",
    bookRatings: Object.create(null),
    placeId: content.places[0]?.id || "",
    chapterId: content.chapters[0]?.id || "",
    playlistId: content.playlists[0]?.id || "",
    temperature: "hot",
    photoIndex: 0,
    promptIndex: 0
  };

  const escape = value => String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const paragraphs = value => String(value || "").split(/\n\s*\n/).filter(Boolean).map(part => `<p>${escape(part).replace(/\n/g, "<br>")}</p>`).join("");
  const colour = value => ["wine", "blue", "ink"].includes(value) ? value : "ink";
  const safeLink = value => {
    if (!value) return "";
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : ""; } catch (_) { return ""; }
  };
  const safeImage = value => {
    if (!value) return "";
    if (/^(\.\/)?assets\/[a-zA-Z0-9_./ -]+$/.test(value) && !value.includes("..")) return value;
    return safeLink(value);
  };
  const byId = (list, id) => list.find(item => item.id === id) || list[0];
  const notify = message => window.SiteUI?.toast(message);
  const openDialog = (title, body) => window.SiteUI?.openDialog(title, body);
  const newId = () => window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

  function readSaved(key) {
    if (Object.hasOwn(memory, key)) return memory[key];
    try {
      const raw = window.localStorage.getItem(key);
      const items = raw ? JSON.parse(raw) : memory[key] || [];
      if (!Array.isArray(items)) return [];
      return items.filter(item => item && typeof item.id === "string" && (
        key === guestKey
          ? typeof item.name === "string" && typeof item.message === "string"
          : typeof item.song === "string" && typeof item.artist === "string"
      )).slice(0, 30);
    } catch (_) { return memory[key] || []; }
  }

  function saveItems(key, items) {
    memory[key] = items;
    try { window.localStorage.setItem(key, JSON.stringify(items)); return true; }
    catch (_) { return false; }
  }

  function heading(label, title, description) {
    return `<header class="inner-head">
      <p class="eyebrow">${escape(label)}</p>
      <h1 class="display-title" tabindex="-1">${title}</h1>
      <p class="page-intro">${escape(description)}</p>
    </header>`;
  }

  function photoPlaceholder(label, className = "") {
    return `<div class="photo-slot ${className}" aria-hidden="true"><span class="slot-orbit"></span><span class="slot-horizon"></span><span class="slot-caption">${escape(label)}</span><span class="slot-cross">✦</span></div>`;
  }

  function about() {
    const profile = content.profile;
    const portrait = safeImage(profile.portrait);
    const social = [
      ["Instagram", safeLink(profile.instagram)],
      ["LinkedIn", safeLink(profile.linkedin)],
      ["Lekondo", safeLink(profile.lekondo)]
    ].filter(item => item[1]);
    return `<article class="page-wrap inner-page inner-about">
      ${heading("The person behind the playlists", "a little <em>more me.</em>", "The longer version of hello. The favourite things, the small stories, the bits that don’t fit in a bio.")}
      <div class="about-editorial">
        <figure class="portrait-figure">
          ${portrait ? `<img class="personal-portrait" src="${escape(portrait)}" alt="${escape(profile.portraitAlt || "A photograph of me")}" width="720" height="900">` : `<div class="portrait-placeholder"><span class="portrait-aura"></span><div class="portrait-outline"><span></span></div><p class="handwritten portrait-note">you, in your element</p><span class="portrait-label">A photograph goes here</span></div>`}
          <figcaption>${portrait ? "the human behind the playlists." : "This frame is waiting for your own photograph."}</figcaption>
        </figure>
        <div class="about-copy">
          <p class="eyebrow">Nice to meet you. Properly.</p>
          <h2 class="serif about-name">${profile.name ? escape(profile.name) : "A person, a few passions,<br>and plenty of <em>footnotes.</em>"}</h2>
          ${profile.bio ? `<div class="body-copy">${paragraphs(profile.bio)}</div>` : `<p>There’s more to a person than a short introduction. This is a place for the music, the books, the photographs, and the very specific things that make someone <em>them.</em></p><p class="sample-note">First-draft introduction. Your own words and stories will make this part yours.</p>`}
          <dl class="about-details">
            <div><dt>Name</dt><dd>${escape(profile.name || "Your name, soon.")}</dd></div>
            <div><dt>Age</dt><dd>${escape(profile.age || "Only if you want to share it.")}</dd></div>
            ${profile.pronouns ? `<div><dt>Pronouns</dt><dd>${escape(profile.pronouns)}</dd></div>` : ""}
            <div><dt>Coffee order</dt><dd>${escape(content.coffee.order)}</dd></div>
          </dl>
          <div class="social-links">${["Instagram", "LinkedIn", "Lekondo"].map(name => {
            const socialUrl = safeLink(profile[name.toLowerCase()]);
            return socialUrl ? `<a class="text-link" href="${escape(socialUrl)}" target="_blank" rel="noopener noreferrer">${name}</a>` : `<span class="social-placeholder">${name} <span>link to come</span></span>`;
          }).join("")}</div>
        </div>
      </div>
      <section class="joel-fieldnotes" aria-label="A few very Joel-coded things">
        <div class="joel-fieldnotes-head"><span class="eyebrow">A FEW VERY SPECIFIC FACTS</span><h2 class="serif">the footnotes <em>matter.</em></h2><p class="handwritten">read at your own risk.</p></div>
        <div class="joel-fieldnotes-grid">
          <article><span>01 / THE DRINK ORDER</span><h3>coffee, coffee, <em>coffee.</em></h3><p>Not addicted. Trust. Water, Milo and coffee are the holy trinity; soda never made the list.</p></article>
          <article><span>02 / THE MENU</span><h3>a bit of a <em>carnivore.</em></h3><p>Picky eater, very much a meat person, and happy with chocolate. Most vegetables and I are still negotiating.</p></article>
          <article><span>03 / THE PLAN</span><h3>spontaneous, <em>but scheduled.</em></h3><p>I prefer to plan and see the big picture before deciding. I also signed up for nine days outdoors, alone.</p></article>
          <article><span>04 / THE DREAM</span><h3>one very small <em>dog.</em></h3><p>Soft toys, cute animals, and a future Pomeranian if I can give it the attention it deserves.</p></article>
        </div>
        <div class="joel-photo-essay"><figure><img src="assets/photos/joel-mirror.webp" loading="lazy" alt="Joel taking a full length mirror portrait"><figcaption>probably on my way somewhere.</figcaption></figure><figure><img src="assets/photos/joel-hike.webp" loading="lazy" alt="Joel outdoors overlooking a mountain landscape"><figcaption>the next interesting thing.</figcaption></figure><figure><img src="assets/photos/joel-dogs.webp" loading="lazy" alt="Joel spending time with dogs"><figcaption>anything cute, especially dogs.</figcaption></figure></div>
        <blockquote class="joel-credo">If I'm ever too <em>comfortable,</em><br>maybe it's time to <em>get out.</em><small>not from fear. towards something new.</small></blockquote>
      </section>
      <section class="little-things-section" aria-labelledby="little-things-title">
        <div><p class="eyebrow">A few ways in</p><h2 class="serif section-title" id="little-things-title">Follow a <em>little thread.</em></h2></div>
        <div class="little-things-links">
          <a href="#/playlists"><span class="little-things-mark">♪</span><span>The music I keep coming back to</span></a>
          <a href="#/coffee"><span class="little-things-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M4 8h13v6a6.5 6.5 0 0 1-13 0V8Zm13 1h2a3 3 0 0 1 0 6h-2M3 22h15M8 5V2m5 3V2"/></svg></span><span>A very specific coffee order</span></a>
          <a href="#/timeline"><span class="little-things-mark">✦</span><span>The stories hidden in the timeline</span></a>
          <a href="#/timeline"><span class="little-things-mark">⌁</span><span>A plot that’s still in progress</span></a>
        </div>
      </section>
    </article>`;
  }

  function bookCover(book, small = false) {
    const image = safeImage(book.cover);
    if (image) return `<div class="v4-book-cover-wrap ${small ? "book-cover-small" : ""}">
      <span class="v4-cover-behind"><small>From my bookshelf</small><strong>${escape(book.title)}</strong><span>${escape(book.author || "")}</span></span>
      <img class="book-cover-image" src="${escape(image)}?default=false" alt="Cover of ${escape(book.title)}" width="480" height="640" loading="lazy" onerror="this.style.display='none'">
    </div>`;
    const coverClass = ["cover-wine", "cover-blue", "cover-ink"].includes(book.coverClass) ? book.coverClass : "cover-ink";
    return `<div class="book-cover ${coverClass} ${small ? "book-cover-small" : ""}" aria-hidden="true">
      <span class="book-spine"></span><span class="book-cover-kicker">a place on the shelf</span>
      <span class="cover-orbit"></span><span class="book-cover-title">${escape(book.title)}</span>
      <span class="book-cover-footer">${escape(book.author || "cover study · sample title")}</span>
    </div>`;
  }

  function booksGrid() {
    const books = content.books.filter(book => state.bookFilter === "all" || book.category === state.bookFilter);
    return books.length ? books.map(book => `<article class="book-item">
      <button class="book-open" type="button" data-book-id="${escape(book.id)}" aria-label="Open ${escape(book.title)}${book.isSample ? ", a sample book layout" : ""}" data-cursor="read">
        ${bookCover(book)}
        <span class="book-item-meta"><span>${escape(book.category)}</span><span>${book.isSample ? "Cover study" : (book.rating ? `${escape(book.rating)} / ${escape(book.ratingOutOf || 10)}` : "Review to come")}</span></span>
        <span class="book-item-title">${escape(book.title)}</span>
        <span class="book-item-action">Open this chapter</span>
      </button>
    </article>`).join("") : `<p class="muted">Nothing in this little corner yet. I will add more books as I remember them.</p>`;
  }

  function books() {
    return `<article class="page-wrap inner-page inner-books">
      ${heading("Books, borrowed words & lingering thoughts", "emotionally <em>bookmarked.</em>", "Some books end. Some just keep having a conversation with you.")}
      <div class="shelf-toolbar"><div class="filter-list" role="group" aria-label="Filter books">${[ ["all", "The whole shelf"], ["fantasy", "Fantasy"], ["murder-mystery", "Murder mystery"], ["japanese-literature", "Japanese literature"], ["nonfiction", "Nonfiction"], ["thriller", "Thriller"], ["historical-fiction", "Historical fiction"], ["contemporary", "Contemporary"] ].map(([value, label]) => `<button type="button" class="filter-chip ${state.bookFilter === value ? "is-active" : ""}" data-book-filter="${value}" aria-pressed="${state.bookFilter === value}">${label}</button>`).join("")}</div><p class="sample-note">${content.books.some(book => book.isSample) ? "Cover studies below are sample layouts, not real recommendations." : "These are books from my actual shelf; only some have finished reviews."}</p></div>
      <div class="book-grid" id="ahp-book-grid">${booksGrid()}</div>
      <aside class="margin-note"><span class="handwritten">a little space for what stays.</span><p>A favourite line. An honest rating. A summary in my own words. That’s the idea.</p></aside>
    </article>`;
  }

  function openBook(id) {
    const book = byId(content.books, id);
    if (!book) return;
    const rating = state.bookRatings[book.id] || book.rating || 0;
    const notes=book.journalScores;
    const journal=notes ? `<div class="joel-book-scorecard" aria-label="My handwritten ratings"><span class="scorecard-label">FROM MY ACTUAL BOOK JOURNAL</span><div class="scorecard-grid"><div><span>Writing style</span><b>${notes.writing} <small>/ 5</small></b></div><div><span>${escape(notes.focus === "new learnings" ? "New learnings ✓" : "Plot ✓")}</span><b>${notes.focusScore || "✓"}${notes.focusScore ? " <small>/ 5</small>" : ""}</b></div><div><span>Unputdownable</span><b>${notes.unputdownable} <small>/ 5</small></b></div><div class="book-mood"><span>How it made me feel</span><b>${escape(notes.mood)}</b></div></div><p>These are the separate marks I circled in my notebook. My final rating below is the one I wrote myself, not an automatic average.</p></div>` : "";
    const quote = book.quote ? `<blockquote class="kept-quote">${escape(book.quote)}</blockquote>${book.quotePage ? `<p class="muted">${escape(book.quotePage)}</p>` : ""}` : `<p class="quote-placeholder">Your favourite line goes here.</p><p class="muted">Add the exact words and where you found them when you fill this shelf.</p>`;
    openDialog(book.title, `<div class="book-dialog-body">${bookCover(book, true)}<div class="book-reading-notes">
      <p class="eyebrow">${book.isSample ? "Sample book layout" : escape(book.author)}</p>
      <h3>What stayed with me</h3>${paragraphs(book.summary)}
      <h3>The line I kept</h3>${quote}
      ${book.coverSource ? `<p class="book-cover-source">Cover via <a href="${escape(safeLink(book.coverSource))}" target="_blank" rel="noopener noreferrer">Open Library</a></p>` : ""}
      ${book.notebook && safeImage(book.notebook) ? `<div class="joel-notebook"><span class="eyebrow">STRAIGHT FROM MY ACTUAL READING JOURNAL</span><a href="${escape(safeImage(book.notebook))}" target="_blank" rel="noopener" title="Open the notebook photo in a new tab"><img src="${escape(safeImage(book.notebook))}" alt="Joel’s handwritten notes about ${escape(book.title)}" loading="lazy"></a></div>` : ''}
      <h3>My little rating notes</h3>${journal || `<p class="muted">The rating page is still unwritten.</p>`}<h3>The final number in my notebook</h3>
      ${book.isSample ? `<div class="rating-choices" role="group" aria-label="Try a sample book rating">${[1, 2, 3, 4, 5].map(score => `<button type="button" data-rate-book="${escape(book.id)}" data-score="${score}" aria-label="Try ${score} out of 5 stars" aria-pressed="${rating === score}" class="rating-star ${score <= rating ? "is-filled" : ""}">✦</button>`).join("")}</div><p id="ahp-rating-note" class="sample-note" role="status">${rating ? `Sample rating: ${rating} / 5. This is not a real recommendation.` : "Try the stars. This is a sample rating, not a real recommendation."}</p>` : `<p class="book-real-rating">${book.rating ? `${escape(book.rating)} / ${escape(book.ratingOutOf || 10)}` : "Not rated yet."}</p>`}
    </div></div>`);
  }

  function placeDetail() {
    const place = byId(content.places, state.placeId);
    if (!place) return `<p class="muted">Your first pin belongs here.</p>`;
    const firstPhoto = place.photos?.find(photo => safeImage(photo.src));
    return `<div class="place-postcard">
      ${firstPhoto ? `<img class="postcard-photo" src="${escape(safeImage(firstPhoto.src))}" alt="${escape(firstPhoto.alt || firstPhoto.caption || place.city)}" width="600" height="400">` : photoPlaceholder("your photograph, here", `postcard-slot scene-${colour(place.colour)}`)}
      <div class="postcard-copy"><p class="eyebrow">${place.isSample ? "Example pin" : escape(place.dates || "A little memory")} · ${escape(place.name)}</p><h2 class="serif">${escape(place.city)}</h2><p>${escape(place.note)}</p><button class="text-link" type="button" data-place-album="${escape(place.id)}">Open the little album</button>${place.video ? `<button class="text-link" type="button" data-place-video="${escape(place.id)}">Watch the trip in 60 seconds ↗</button>` : ""}</div>
    </div>`;
  }

  function scrapbookPhotos() {
    const photos = content.places.flatMap(place => (place.photos || []).filter(photo => safeImage(photo.src)).map(photo => ({...photo, place: place.city, isSample: false})));
    return photos.length ? photos : [
      {caption: "the view", isSample: true, colour: "blue"},
      {caption: "a little detour", isSample: true, colour: "wine"},
      {caption: "the part I kept", isSample: true, colour: "ink"}
    ];
  }

  function travel() {
    const photos = scrapbookPhotos();
    return `<article class="page-wrap inner-page inner-travel">
      ${heading("Places & little escapes", "elsewhere, <em>briefly.</em>", "Places, photographs, and the things that come home with you that aren’t souvenirs.")}
      <p class="sample-note travel-demo-note">${content.places.some(place => place.isSample) ? "Try the example pins. These locations demonstrate the map; your actual travel history is still to come." : "Choose a place on the map or in the list below."}</p>
      <div class="atlas-layout"><section class="atlas-map" aria-label="Interactive travel map">
        <div class="world-map-surface">
          <img class="world-map-image" src="./assets/world-map.svg" alt="" width="1000" height="500">
          <span class="map-world-label">a few dots, a lot of stories</span>
          ${content.places.map(place => {
            const x = Math.max(0, Math.min(100, (Number(place.longitude) + 180) / 360 * 100));
            const y = Math.max(0, Math.min(100, (90 - Number(place.latitude)) / 180 * 100));
            const offset = place.pinOffset === "south" ? "south" : "north";
            return `<button type="button" class="map-pin pin-${offset} ${state.placeId === place.id ? "is-selected" : ""}" style="left:${x.toFixed(4)}%;top:${y.toFixed(4)}%" data-place-id="${escape(place.id)}" aria-label="${place.isSample ? "Example location: " : ""}${escape(place.city)}, ${escape(place.name)}" aria-pressed="${state.placeId === place.id}"><span class="pin-label">${escape(place.code)}</span></button>`;
          }).join("")}
        </div>
        <div class="map-place-tabs" role="group" aria-label="Choose a destination">${content.places.map(place => `<button type="button" class="map-place-tab ${state.placeId === place.id ? "is-active" : ""}" data-place-id="${escape(place.id)}" aria-pressed="${state.placeId === place.id}">${escape(place.name)}</button>`).join("")}</div>
        <p class="map-footnote">Tap a pin, or pick a place from the list.</p>
      </section><div id="ahp-place-detail" aria-live="polite">${placeDetail()}</div></div>
      <section class="scrapbook-section" aria-labelledby="scrapbook-title"><div class="section-heading"><div><p class="eyebrow">A digital scrapbook</p><h2 class="serif section-title" id="scrapbook-title">the camera roll <em>escaped.</em></h2></div><p class="handwritten">little moments,<br>kept on purpose.</p></div>
        <div class="scrapbook-grid">${photos.map((photo, index) => `<button class="scrap-frame frame-${index % 3}" type="button" data-photo-index="${index}" aria-label="Open ${escape(photo.caption || photo.place || "photograph")}" data-cursor="peek"><span class="scrap-tape" aria-hidden="true"></span>${photo.isSample ? photoPlaceholder("photo slot", `scene-${colour(photo.colour)}`) : `<img src="${escape(safeImage(photo.src))}" alt="${escape(photo.alt || photo.caption || photo.place)}" width="600" height="700" loading="lazy">`}<span class="scrap-caption">${escape(photo.caption || photo.place)}</span>${photo.isSample ? `<span class="scrap-sample">Your own photo goes here</span>` : ""}</button>`).join("")}</div>
      </section>
    </article>`;
  }

  function openPhoto(index) {
    const photos = scrapbookPhotos();
    if (!photos.length) return;
    state.photoIndex = (index + photos.length) % photos.length;
    const photo = photos[state.photoIndex];
    openDialog(photo.caption || photo.place || "A little moment", `<div class="photo-dialog">${photo.isSample ? `${photoPlaceholder("your photograph, here", `photo-dialog-slot scene-${colour(photo.colour)}`)}<p>This frame is waiting for your own photograph and the story behind it.</p><p class="sample-note">Empty album preview. These are illustrated photo slots.</p>` : `<img src="${escape(safeImage(photo.src))}" alt="${escape(photo.alt || photo.caption || photo.place)}"><p>${escape(photo.caption || "")}</p>`}<div class="photo-dialog-controls"><button class="button-outline" type="button" data-photo-step="-1">Previous photo</button><span class="muted">${state.photoIndex + 1} of ${photos.length}</span><button class="button-outline" type="button" data-photo-step="1">Next photo</button></div></div>`);
  }

  function openPlaceAlbum(id) {
    const place = byId(content.places, id);
    if (!place) return;
    const photos = (place.photos || []).filter(photo => safeImage(photo.src));
    openDialog(`${place.city}, in little moments`, photos.length ? `<div class="place-album">${place.video ? `<div class="joel-video-in-dialog"><video controls playsinline preload="metadata" src="${escape(safeImage(place.video))}" aria-label="Video from ${escape(place.city)}"></video><p>My little film from the trip.</p></div>` : ""}${photos.map(photo => `<figure><img src="${escape(safeImage(photo.src))}" alt="${escape(photo.alt || photo.caption || place.city)}" loading="lazy"><figcaption>${escape(photo.caption || "")}</figcaption></figure>`).join("")}</div>` : `<div class="empty-album">${photoPlaceholder("a memory goes here", `photo-dialog-slot scene-${colour(place.colour)}`)}<h3>A little album, waiting to happen.</h3><p>Add your photographs, dates, and a few words about what you remember.</p>${place.isSample ? `<p class="sample-note">${escape(place.city)} is an example location, not a confirmed trip.</p>` : ""}</div>`);
  }

  function chapterDetail() {
    const chapter = byId(content.chapters, state.chapterId);
    if (!chapter) return "";
    const original = safeImage(chapter.imageFull || chapter.image);
    const thumbnail = safeImage(chapter.image);
    return `<div class="chapter-card v4-chapter-card"><div class="chapter-topline"><span class="eyebrow">${escape(chapter.date || "a little while ago")}</span><span class="chapter-flower" aria-hidden="true">✦</span></div><h2 class="serif">${escape(chapter.title)}</h2><div class="v4-chapter-layout">${thumbnail ? `<a class="v4-chapter-photo" href="${escape(original)}" target="_blank" rel="noopener" title="${chapter.cropReady ? "Open photograph" : "Open the full photograph"}"><img src="${escape(thumbnail)}" alt="${escape(chapter.caption || chapter.label)}" loading="lazy"><small>${chapter.cropReady ? "open photo ↗" : "view the whole photo ↗"}</small></a>` : ""}${chapter.body ? `<div class="chapter-story">${paragraphs(chapter.body)}</div>` : `<p>${escape(chapter.prompt || "A little memory to fill in.")}</p>`}</div><span class="handwritten chapter-aside">still becoming.</span></div>`;
  }


  function storyObject(storyId) {
    const kind = content.stories.find(item => item.id === storyId)?.kind || ({'changed-the-plot':'plane','tp-global-studies':'plane','small-hill':'plane','song-backstory':'vinyl','miss-this':'camera','sister-coffee':'coffee','pawprints':'dog','bookshelf-confession':'book','piano-moment':'piano','cassette-memory':'cassette','places-that-stayed':'plane','jjlin-mum':'vinyl','school-last-note':'cassette','backstage-awards':'piano','nyp-change':'book','pomeranian-dream':'dog','yep-2024':'plane','germany-growth':'plane'})[storyId] || 'star';
    const customArt = window.ReverieStickers?.art(kind);
    if (customArt) return `<span class="life-object-art art-${escape(kind)}">${customArt}</span>`;
    const base='viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true"';
    const art={
      cassette:`<svg ${base}><rect x="12" y="18" width="136" height="80" rx="8" fill="#b9c9ed" stroke="#e9edff" stroke-width="3"/><rect x="22" y="31" width="116" height="45" rx="4" fill="#25314b"/><path d="M22 30h116" stroke="#ca0123" stroke-width="5"/><g class="tape-reel"><circle cx="53" cy="55" r="17" fill="#cad5ef"/><circle cx="53" cy="55" r="8" fill="#273550"/><path d="M53 39v31M37 55h32" stroke="#4e607d" stroke-width="3"/></g><g class="tape-reel"><circle cx="107" cy="55" r="17" fill="#cad5ef"/><circle cx="107" cy="55" r="8" fill="#273550"/><path d="M107 39v31M91 55h32" stroke="#4e607d" stroke-width="3"/></g><path d="M31 85h98l-8 12H39z" fill="#7e1838"/><rect x="60" y="38" width="40" height="5" fill="#e2d5d8"/></svg>`,
      plane:`<svg ${base}><g class="plane-body"><path d="M15 66 64 59 98 18q7-9 13-6t1 11L93 59l48 16c5 2 7 6 2 10l-55-8-27 21-14-2 17-28-49 10z" fill="#d3dff7" stroke="#a1b7df" stroke-width="2"/><path d="M48 66h61" stroke="#ca0123" stroke-width="5"/><path d="M72 54 93 29" stroke="#5d719a" stroke-width="3"/><circle cx="85" cy="63" r="4" fill="#ca0123"/></g><path d="m22 27 16 6M16 43l25 3" stroke="#f28ba3" stroke-width="2" stroke-linecap="round"/></svg>`,
      coffee:`<svg ${base}><ellipse cx="80" cy="95" rx="52" ry="9" fill="#697a9d" opacity=".45"/><path d="M38 43h80v28q0 26-40 26T38 71z" fill="#e3dfdf" stroke="#a3add2" stroke-width="3"/><path d="M118 51h11c22 0 19 29-8 28" stroke="#e3dfdf" stroke-width="11" stroke-linecap="round"/><ellipse cx="78" cy="43" rx="40" ry="12" fill="#7a4338" stroke="#ded5d2" stroke-width="3"/><path class="foam-heart" d="M78 52q-18-11-14-17 5-9 14-1 9-8 14 1 4 7-14 17z" fill="#f2e3ca"/><path class="foam-swan" d="M58 48q15-9 20-6 14 0 14-15 0-5 5-5 5 0 5 6-1 13-12 17 13 0 19 4-25 2-38 4-6-4-13-5z" fill="#f3e5d1"/></svg>`,
      piano:`<svg ${base}><rect x="10" y="22" width="140" height="70" rx="7" fill="#a71d42" stroke="#f28ca2" stroke-width="3"/><rect x="17" y="31" width="126" height="52" rx="2" fill="#161b2b"/>${Array.from({length:12},(_,i)=>`<rect class="piano-key" x="${20+i*10}" y="34" width="9" height="47" rx="1" fill="#e0e5f2" style="--key:${i}"/>`).join('')}${[0,1,3,4,5,7,8,10].map(i=>`<rect x="${27+i*10}" y="34" width="6" height="28" rx="1" fill="#263049"/>`).join('')}<path d="M22 87h116" stroke="#efb7c8" stroke-width="2"/></svg>`,
      book:`<svg ${base}><path d="M25 14h49v80H25q-8 0-8-8V20q0-6 8-6z" fill="#b5485c" stroke="#ffafbb" stroke-width="3"/><path class="book-page" d="M74 14h61q8 0 8 8v62q0 10-9 10H74z" fill="#b5c6e7" stroke="#eff3fc" stroke-width="3"/><path d="M74 15v81" stroke="#273653" stroke-width="3"/><path d="M87 30h38M87 42h32M87 54h38" stroke="#6e83ae" stroke-width="2"/><path d="M36 28h23M36 40h23M36 52h18" stroke="#ffc9d4" stroke-width="2"/></svg>`,
      vinyl:`<svg ${base}><g class="vinyl-disc"><circle cx="81" cy="54" r="48" fill="#0e1420" stroke="#8b9bb4" stroke-width="2"/>${[44,38,33,27].map(r=>`<circle cx="81" cy="54" r="${r}" stroke="#34405a" stroke-width="1"/>`).join('')}<circle cx="81" cy="54" r="18" fill="#bb1f45"/><circle cx="81" cy="54" r="3" fill="#f4dce4"/><text x="81" y="57" fill="white" font-family="Georgia" font-size="11" text-anchor="middle">J.</text></g><path d="M129 14 146 30 134 72" stroke="#c2cde9" stroke-width="5" stroke-linecap="round"/></svg>`,
      camera:`<svg ${base}><rect x="12" y="25" width="136" height="74" rx="9" fill="#849bb8" stroke="#e4ecfc" stroke-width="3"/><path d="M38 25 48 13h44l10 12" stroke="#e4ecfc" stroke-width="4"/><circle cx="80" cy="62" r="26" fill="#202c41" stroke="#dee9fa" stroke-width="5"/><circle cx="80" cy="62" r="13" fill="#526d9c"/><rect class="camera-flash" x="121" y="36" width="12" height="7" rx="2" fill="#ffe0ee"/></svg>`,
      dog:`<svg ${base}><path d="M35 55q-16-26 8-36l18 11q17-9 37 2l19-13q22 9 10 34 8 13-3 27-16 21-43 21-34 0-45-21-9-13-1-25z" fill="#d7c4a4" stroke="#fae3c6" stroke-width="3"/><path d="M56 51q8-11 19 0m22 0q8-11 19 0" stroke="#4c3b39" stroke-width="4" stroke-linecap="round"/><ellipse cx="85" cy="70" rx="9" ry="6" fill="#3b2c37"/><path d="M84 76q-2 9-13 9m15-9q2 9 13 9" stroke="#3b2c37" stroke-width="3" stroke-linecap="round"/></svg>`,
      star:`<svg ${base}><path d="m80 6 15 34 35 14-35 15-15 34-15-34-35-15 35-14z" fill="#f38da3"/></svg>`
    };
    return `<span class="life-object-art art-${kind}">${art[kind]}</span>`;
  }
  function storyButton(storyId, i, placement = '') {
    const story = content.stories.find(item => item.id === storyId);
    if (!story) return "";
    return `<button type="button" class="life-charm life-charm-${i%4} v4-life-charm${placement ? " v8-sticker" : ""}"${placement ? ` style="${placement}"` : ""} data-story-id="${escape(storyId)}" title="Read: ${escape(story.title)}" aria-label="Open story: ${escape(story.title)}">${storyObject(storyId)}<small>${escape(story.title)}</small></button>`;
  }

  function timeline() {
    const dates = content.chapters;
    return `<article class="inner-page inner-timeline reverie-timeline joel-full-timeline">
      ${heading("A constellation of almosts, always, and once-upon-a-times", "the plot <em>so far.</em>", "Drag sideways and see what you find. Little souvenirs, photographs and things that remind me of each chapter.")}
      <div class="timeline-intro-line"><span class="handwritten">not necessarily in a straight line.</span><span>REAL CHAPTERS / NO FINAL ENDING</span></div>
      <div class="life-rail-controls"><p>SWIPE, DRAG OR USE THE ARROWS <span aria-hidden="true">↔</span></p><div><button type="button" data-life-direction="-1" aria-label="Scroll timeline to the left">←</button><button type="button" data-life-direction="1" aria-label="Scroll timeline to the right">→</button></div></div>
      <div class="life-rail" id="life-rail" tabindex="0" aria-label="Horizontal life timeline; use arrows or shift plus scroll">
        <div class="life-rail-track">
          ${dates.map((chapter, i) => {
            const photo = safeImage(chapter.image);
            const storyIds = Array.isArray(chapter.storyIds) ? chapter.storyIds : [];
            return `<div class="life-event ${i%2 ? "under" : "over"}" style="--i:${i};${window.ReverieStickers?.chapterStyle(chapter.id,i) || ""}" data-life-event="${escape(chapter.id)}">
              <div class="life-thread" aria-hidden="true"></div>
              <button type="button" class="life-photo-card ${state.chapterId === chapter.id ? "is-active" : ""}" data-chapter-id="${escape(chapter.id)}" aria-label="Explore chapter ${escape(chapter.label)}" aria-pressed="${state.chapterId === chapter.id}">
                <span class="life-photo-frame">${photo ? `<img src="${escape(photo)}" alt="${escape(chapter.caption || chapter.label)}" loading="lazy">` : `<span class="life-empty-art art-${i%4}"><i>${["✦","✈","♫","☕"][i%4]}</i><small>YOUR PHOTO HERE</small></span>`}</span>
                <span class="life-photo-caption"><b>${escape(chapter.label)}</b><em>${escape(chapter.caption || "another chapter, soon")}</em></span>
              </button>
              <button type="button" class="life-node ${state.chapterId === chapter.id ? "is-active" : ""}" data-chapter-id="${escape(chapter.id)}" aria-label="Select chapter ${escape(chapter.label)}" aria-pressed="${state.chapterId === chapter.id}"><span aria-hidden="true">·</span><small>${escape(chapter.date || "date to come")}</small></button>
              ${window.ReverieStickers?.flourishes(chapter.id) || ""}<div class="life-charm-row">${storyIds.map((id,j) => storyButton(id,i+j,window.ReverieStickers?.positions(chapter.id,j,storyIds.length) || "")).join("")}</div>
            </div>`;
          }).join("")}
          <div class="life-endcap"><span>✦</span><h3>and whatever<br><em>comes next.</em></h3><span class="handwritten">to be continued... obviously.</span></div>
        </div>
      </div>
      <p class="timeline-preview-note joel-real-timeline-note">a few little things scattered through my life. click a photo or an object to find its story. ♡</p>
      <section class="timeline-chapter-panel" aria-labelledby="story-panel-title"><div class="timeline-panel-head"><p class="eyebrow">YOU SELECTED A CHAPTER</p><h2 class="serif" id="story-panel-title">behind the <em>little star.</em></h2></div><div id="ahp-chapter-detail" aria-live="polite">${chapterDetail()}</div></section>
      ${storyRail()}
    </article>`;
  }

  function storyGallery(story) {
    const photos = Array.isArray(story.photos) ? story.photos.filter(p => p && safeImage(p.src)) : [];
    if (!photos.length) return "";
    return `<div class="v9-story-gallery">${photos.map(photo => `<figure class="${photo.layout === "strip" ? "v9-strip" : ""}"><a href="${escape(safeImage(photo.src))}" target="_blank" rel="noopener" title="Open the photograph"><img src="${escape(safeImage(photo.src))}" alt="${escape(photo.alt || photo.caption || story.title)}" loading="lazy" decoding="async"></a><figcaption>${escape(photo.caption || "")}</figcaption>${photo.clip && safeImage(photo.clip) ? `<details><summary>play the little clip</summary><video controls playsinline preload="none" src="${escape(safeImage(photo.clip))}">Your browser does not support video.</video></details>` : ""}</figure>`).join("")}</div>`;
  }

  function storyRail() {
    const ordered = [...new Set(content.chapters.flatMap(ch => ch.storyIds || []).concat(content.stories.map(s => s.id)))];
    const items = ordered.map(id => content.stories.find(s => s.id === id)).filter(Boolean);
    return `<section class="timeline-story-drawer v9-story-drawer" aria-labelledby="story-index-heading"><div class="v9-story-head"><div><p class="eyebrow">THE OBJECTS HAVE STORIES</p><h2 id="story-index-heading">Click a <em>curiosity.</em></h2><p>A few little things that remind me of the chapters. Pick one to open a photograph, a film or a story.</p></div><div class="v9-story-controls"><button type="button" data-v9-direction="-1" aria-label="Scroll stories left">←</button><button type="button" data-v9-pause aria-label="Pause automatic story scrolling" aria-pressed="false">pause drift</button><button type="button" data-v9-direction="1" aria-label="Scroll stories right">→</button></div></div><div class="v9-story-viewport" tabindex="0" role="region" aria-label="Scrolling collection of story objects"><div class="v9-story-track"><div class="v9-story-set">${items.map(story => {const count = story.photos?.length || (story.image ? 1 : 0);const clips = story.photos?.filter(p => p.clip).length || (story.video ? 1 : 0);const meta = [count ? `${count} photo${count === 1 ? "" : "s"}` : "",clips ? `${clips} clip${clips === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ") || "a little story";return `<button type="button" class="v9-story-object" data-story-id="${escape(story.id)}" aria-label="Open story: ${escape(story.title)}">${storyObject(story.id)}<span class="v9-story-name">${escape(story.title)}</span><small class="v9-story-meta">${escape(meta)}</small></button>`;}).join("")}</div></div></div><p class="v9-story-hint">drift a little, swipe or drag sideways. pause whenever you like. ♡</p></section>`;
  }

  function openLifeStory(id) {
    const story = content.stories.find(item => item.id === id);
    if (!story) return;
    openDialog(story.title, `<div class="life-story-detail"><span class="eyebrow">${escape(story.label)} / A LITTLE STORY</span>${story.image && safeImage(story.image) ? `<img class="joel-story-image" src="${escape(safeImage(story.image))}" alt="A photograph from ${escape(story.title)}" loading="lazy">` : ""}${storyGallery(story)}${story.body ? `<div class="chapter-story">${paragraphs(story.body)}</div>` : `<div class="life-story-placeholder"><span aria-hidden="true">✦</span><p>${escape(story.prompt)}</p><small>This is a writing prompt for Joel, not a published personal story yet.</small></div>`}${story.video && safeImage(story.video) ? `<video class="joel-story-video" controls preload="metadata" playsinline src="${escape(safeImage(story.video))}">Your browser doesn’t support embedded video.</video>` : ""}${story.audio && safeImage(story.audio) ? `<div class="joel-recording"><span class="eyebrow">A LITTLE PIANO MOMENT</span><audio controls preload="none" src="${escape(safeImage(story.audio))}"></audio><small>Joel playing the Aria from Bach’s BWV 828.</small></div>` : ""}<p class="handwritten">everything has a backstory.</p></div>`);
  }

  function playlistDetail() {
    const playlist = byId(content.playlists, state.playlistId);
    if (!playlist) return "";
    const url = safeLink(playlist.url);
    return `<div class="playlist-selected"><p class="eyebrow">${escape(playlist.category)}</p><h2 class="serif">${escape(playlist.title)}</h2><p>${escape(playlist.description)}</p>${url ? `<a class="button-outline" href="${escape(url)}" target="_blank" rel="noopener noreferrer">Open playlist</a>` : `<p class="sample-note playlist-link-note">Your playlist link is still to come.</p>`}${playlist.tracks?.length ? `<ul class="track-list">${playlist.tracks.map(track => `<li><span>${escape(track.title)}</span><span class="muted">${escape(track.artist)}</span></li>`).join("")}</ul>` : ""}</div>`;
  }

  function songList() {
    const songs = readSaved(songKey);
    return songs.length ? `<div class="saved-song-list">${songs.map(song => `<article class="saved-song"><span class="song-note-icon" aria-hidden="true">♪</span><div><h3>${escape(song.song.slice(0, 120))}</h3><p class="muted">${escape(song.artist.slice(0, 120))}</p>${song.why ? `<p>${escape(String(song.why).slice(0, 240))}</p>` : ""}${song.name ? `<span class="song-from">From ${escape(String(song.name).slice(0, 40))}</span>` : ""}</div><button class="note-remove" type="button" data-remove-song="${escape(song.id)}" aria-label="Remove ${escape(song.song.slice(0, 120))} from this device">Remove</button></article>`).join("")}</div>` : `<p class="local-empty-note">No song suggestions on this device yet. Yours can be the first.</p>`;
  }

  function playlists() {
    const moods=content.songMoods || [];
    return `<article class="page-wrap inner-page inner-playlists joel-music-room v4-music-room">
      ${heading("A few different versions of me", "on repeat, <em>with feeling.</em>", "Different moods, different little versions of me. I will fill this shelf with exact titles as I find them.")}
      <div class="v4-music-intro"><div class="joel-song-sleeve"><div class="joel-song-circle"><span>J.</span></div><small>SIDE A, SIDE B, SOMEWHERE IN BETWEEN</small><span class="handwritten">just one more song.</span></div><div class="v4-music-intro-copy"><p class="eyebrow">THE SOUNDTRACK DEPARTMENT</p><h2>One person.<br><em>More than one playlist.</em></h2><p>I listen to music wherever I go. Sometimes it is Chinese music, sometimes I go back to piano, and sometimes it is just whatever fits the ride. I am still sorting out my actual most played songs, so I would rather leave a space than pretend to know the list.</p></div></div>
      <div class="v4-mood-grid">${moods.map((m,i)=>`<article class="v4-mood-card"><span class="mood-number">SIDE ${String(i+1).padStart(2,'0')}</span><h3>${escape(m.name)}</h3><p>${escape(m.detail)}</p><div class="v4-mood-notes">${m.artists?.length ? `<small>ARTISTS I KNOW I'VE LISTENED TO</small><strong>${m.artists.map(escape).join(' · ')}</strong>` : `<small>SONG TITLES TO COME</small>`}<span>${escape(m.note)}</span></div>${m.audio && safeImage(m.audio) ? `<audio controls preload="none" src="${escape(safeImage(m.audio))}" aria-label="Joel at the piano"></audio>` : ""}</article>`).join('')}</div>
      <p class="v4-music-honesty">These are my own listening moods. The exact tracks from my Spotify listening history are not displayed here yet, and my private playlists are not linked.</p>
      <section class="song-recommendation" aria-labelledby="song-rec-title"><div class="song-rec-copy"><p class="eyebrow">YOUR TURN</p><h2 class="serif section-title" id="song-rec-title">put me onto <em>something.</em></h2><p>A song you think I would love, or one you simply need someone else to hear.</p><p class="sample-note">This is a demo. Suggestions are saved on your own browser and are not sent to me yet.</p></div><form class="song-form" id="ahp-song-form"><div class="form-row"><div class="form-field"><label for="ahp-song-title">Song title</label><input id="ahp-song-title" name="song" required maxlength="120" placeholder="The one I need to hear"></div><div class="form-field"><label for="ahp-song-artist">Artist</label><input id="ahp-song-artist" name="artist" required maxlength="120" placeholder="Who's it by?"></div></div><div class="form-field"><label for="ahp-song-name">Your name <span>(optional)</span></label><input id="ahp-song-name" name="name" maxlength="40" placeholder="A name or nickname"></div><div class="form-field"><label for="ahp-song-why">Why this one? <span>(optional)</span></label><textarea id="ahp-song-why" name="why" rows="3" maxlength="240" placeholder="Set the scene for me."></textarea></div><button class="button" type="submit">Save this suggestion</button><p class="form-status" id="ahp-song-status" role="status"></p></form></section>
      <section class="local-suggestions" aria-labelledby="local-songs-title"><h2 id="local-songs-title" class="local-section-title">Suggestions on this device</h2><div id="ahp-song-list">${songList()}</div></section>
    </article>`;
  }

  function coffee() {
    const coffee = content.coffee;
    const shopLink = safeLink(coffee.beanShopUrl);
    return `<article class="page-wrap inner-page inner-coffee">
      ${heading("A small ritual, a very good excuse to linger", "the usual, <em>please.</em>", coffee.order)}
      <div class="coffee-editorial"><div class="coffee-visual"><div class="coffee-art" id="ahp-coffee-art" data-temperature="${state.temperature}" role="img" aria-label="A stylised ${state.temperature} mocha"><span class="coffee-light"></span><span class="coffee-steam steam-one"></span><span class="coffee-steam steam-two"></span><span class="coffee-steam steam-three"></span><div class="coffee-saucer"></div><div class="coffee-cup"><span class="coffee-handle"></span><div class="coffee-liquid"><span class="coffee-foam"></span><span class="coffee-ice ice-one"></span><span class="coffee-ice ice-two"></span></div><span class="cup-wordmark">joel’s<br><em>rêverie.</em></span></div><span class="handwritten coffee-art-note">stay for another.</span></div><div class="coffee-temperature"><span>Try the cup</span><div class="filter-list" role="group" aria-label="Change the coffee illustration">${["hot", "iced"].map(temperature => `<button type="button" class="filter-chip ${state.temperature === temperature ? "is-active" : ""}" data-coffee-temperature="${temperature}" aria-pressed="${state.temperature === temperature}">${temperature === "hot" ? "Hot" : "Iced"}</button>`).join("")}</div></div><p class="sample-note coffee-visual-note">An illustration to play with. My hot-or-iced preference is still to come.</p></div><div class="coffee-menu"><p class="eyebrow">The house preference</p><h2 class="coffee-order serif">Mocha.<br><em>Obviously.</em></h2><p>Coffee, chocolate, and a perfectly good reason to take your time.</p><dl class="coffee-facts"><div><dt>The order</dt><dd>${escape(coffee.order)}</dd></div><div><dt>The brew method</dt><dd>${escape(coffee.brewMethod)}</dd></div><div><dt>The beans</dt><dd>${escape(coffee.beans || "The Thailand favourites. Details to come.")}</dd></div></dl></div></div>
      <section class="bean-story" aria-labelledby="beans-title"><div class="bean-label"><span class="eyebrow">A very good find</span><span class="bean-line-art" aria-hidden="true"></span><span class="serif">Thailand</span><span class="handwritten">worth the suitcase space.</span></div><div><p class="eyebrow">The beans have a backstory</p><h2 class="serif section-title" id="beans-title">a little ritual,<br><em>with my sister.</em></h2><p>${escape(coffee.story)}</p>${coffee.beanShop ? `<p class="bean-shop-name">${shopLink ? `<a class="text-link" href="${escape(shopLink)}" target="_blank" rel="noopener noreferrer">${escape(coffee.beanShop)}</a>` : escape(coffee.beanShop)}</p>` : `<p class="sample-note">Shop name, favourite beans and a photograph to come.</p>`}</div></section>
    </article>`;
  }

  function guestbook() {
    return `<article class="inner-page reverie-guestbook joel-full-board">
      ${heading("A pocket universe with room for you", "the constellation <em>wall.</em>", "Drag the sky around, zoom into someone's corner, and leave a little piece of your world here.")}
      <div class="board-intro"><span class="handwritten">good things tend to leave a trace.</span><span class="board-status">✦ <span id="board-mode-label">PREVIEW MODE / THIS BROWSER ONLY</span></span></div>
      <div class="board-layout">
        <button type="button" class="board-compose-toggle" id="board-compose-toggle" aria-expanded="false" aria-controls="board-compose-panel">✦ leave a note</button>
        <section class="pinboard-section" aria-labelledby="board-heading"><div class="pinboard-topbar"><div><p class="eyebrow" id="board-heading">THE LITTLE UNIVERSE</p><p class="board-guide">Pan anywhere • zoom • pin a dot or leave a sticky note</p></div><div class="pinboard-tools"><button type="button" data-board-zoom="out" aria-label="Zoom out" title="Zoom out">−</button><span id="board-zoom-value" aria-live="polite">70%</span><button type="button" data-board-zoom="in" aria-label="Zoom in" title="Zoom in">+</button><button type="button" class="board-home-button" data-board-zoom="reset">recenter ↗</button></div></div>
          <div class="pinboard-viewport" id="pinboard-viewport" role="region" aria-label="Moveable and zoomable guestbook board" tabindex="0"><div class="pinboard-world" id="pinboard-world"><div class="board-underlay" aria-hidden="true"><div class="board-map-title">somewhere between Singapore and the stars</div><div class="board-map-island"><img src="assets/singapore-island.svg?v=5" alt="" decoding="async" loading="lazy"></div><div class="board-ocean-label">an ocean for our little notes</div><span class="board-deco deco-a">✦</span><span class="board-deco deco-b">✧</span><span class="board-deco deco-c">♫</span><span class="board-deco deco-d">☕</span><span class="board-deco deco-e">↝</span><span class="board-deco deco-f">✈</span><span class="board-written board-written-one">you found me.</span><span class="board-written board-written-two">a small constellation of hellos</span></div><div id="pinboard-notes"></div><span class="board-placement" id="board-placement" hidden>✦ your note goes here</span></div></div>
          <button type="button" class="board-prompt-bubble" id="board-prompt-toggle" aria-expanded="false" aria-controls="board-prompts" title="Need a little inspiration?"><span aria-hidden="true">?</span><span>little nudge</span></button><div class="board-prompts" id="board-prompts" hidden><p class="eyebrow">DON’T KNOW WHAT TO WRITE?</p><p class="handwritten">no pressure, angel.</p><button type="button" data-board-prompt="A song you NEED to hear: ">a song to listen to ♫</button><button type="button" data-board-prompt="The tiniest thing that made me smile today: ">a tiny joy ✦</button><button type="button" data-board-prompt="My most unserious opinion: ">a hot take ☕</button><button type="button" data-board-prompt="A place I think you should see: ">a place worth sharing ✈</button></div>
          <div class="board-bottomline"><span class="board-map-credit">Map: <a href="https://data.gov.sg/datasets/d_8594ae9ff96d0c708bc2af633048edfb/view" target="_blank" rel="noopener noreferrer">URA Master Plan 2019, no sea</a> (indicative planning boundaries, not for navigation).</span><span>TIP: choose a place or tap anywhere</span></div>
        </section>
        <aside class="pinboard-compose" id="board-compose-panel" hidden><button type="button" class="board-compose-close" id="board-compose-close" aria-label="Close note editor">×</button><p class="eyebrow">LEAVE YOUR MARK</p><h2 class="serif">A little note<br><em>from you.</em></h2><p>It doesn't have to be profound. Just you.</p>
          <form id="reverie-note-form"><label for="reverie-guest-name">What should I call you?</label><input id="reverie-guest-name" name="name" required maxlength="40" placeholder="Name or nickname"><label for="reverie-guest-message">What's on your mind?</label><textarea id="reverie-guest-message" name="message" required rows="6" maxlength="320" placeholder="I was here, and…"></textarea><span class="board-counter" id="board-char-count">0 / 320</span>
            <fieldset class="board-kind"><legend>What are we leaving?</legend><label><input type="radio" name="kind" value="sticky" checked><span>✎ note</span></label><label><input type="radio" name="kind" value="pin"><span>● map pin</span></label></fieldset>
            <div class="board-stamps"><p class="eyebrow">SEAL IT WITH</p><label><input type="radio" name="stamp" value="star" checked><span>✦</span></label><label><input type="radio" name="stamp" value="heart"><span>♡</span></label><label><input type="radio" name="stamp" value="music"><span>♫</span></label><label><input type="radio" name="stamp" value="coffee"><span>☕</span></label></div>
            <label class="board-place-label" for="board-place-select">Somewhere in Singapore? (optional)</label><select id="board-place-select"><option value="">Choose a place or tap the map</option></select><button type="button" class="button-outline board-pick-location" id="board-pick-location">✦ pick where to pin it</button><p class="board-location-status" id="board-location-status">Or just leave it to the stars.</p><button class="button primary-button" type="submit">Pin it to the universe ↗</button><p class="board-message" id="board-message" role="status" aria-live="polite"></p>
          </form>
          <div class="board-private-notice"><strong>About your little note</strong><p id="board-data-notice">Notes currently stay in your browser. When the shared board is connected, messages will be public. Please do not include private addresses or contact information.</p></div>
        </aside>
      </div>
    </article>`;
  }

  const renderers = {about, books, travel, timeline, playlists, coffee, guestbook};

  function render(route) {
    return renderers[route] ? renderers[route]() : `<article class="page-wrap inner-page">${heading("A little wrong turn", "not quite <em>here.</em>", "This page hasn’t found its way into the story yet.")}<a href="#/" class="button-outline">Back to hello</a></article>`;
  }

  function mount(route) {
    if (route === "guestbook") window.ReverieBoard?.mount();
    if (route === "timeline") {
      window.ReverieStoryRail?.mount(document.querySelector(".v9-story-drawer"));
      const rail = document.getElementById("life-rail");
      if (!rail) return;
      let drag = null;
      rail.addEventListener("pointerdown", event => {
        if (event.pointerType === "touch" || event.button !== 0 || event.target.closest("button")) return;
        drag = {id:event.pointerId,x:event.clientX,from:rail.scrollLeft};
        rail.setPointerCapture(event.pointerId);
      });
      rail.addEventListener("pointermove", event => {
        if (!drag || drag.id !== event.pointerId) return;
        rail.scrollLeft = drag.from - (event.clientX - drag.x);
      });
      function finishDrag(event) {
        if (!drag || event.pointerId !== drag.id) return;
        drag=null;
        try { rail.releasePointerCapture(event.pointerId); } catch (_) {}
      }
      rail.addEventListener("pointerup", finishDrag);
      rail.addEventListener("pointercancel", finishDrag);
      rail.addEventListener("keydown", event => {
        if (event.target!==rail) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          rail.scrollBy({left:event.key==="ArrowRight"?270:-270,behavior:"smooth"});
        }
      });
    }
  }

  function setPressed(selector, attribute, id, activeClass = "is-active") {
    document.querySelectorAll(selector).forEach(button => {
      const selected = button.getAttribute(attribute) === id;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle(activeClass, selected);
    });
  }

  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    if (!target) return;
    let button;
    if ((button = target.closest("[data-story-id]"))) {
      openLifeStory(button.dataset.storyId);
    } else if ((button = target.closest("[data-life-direction]"))) {
      const rail = document.querySelector("#life-rail");
      const by = button.dataset.lifeDirection === "1" ? 400 : -400;
      rail?.scrollBy({left:by, behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    } else if ((button = target.closest("[data-book-id]"))) {
      openBook(button.dataset.bookId);
    } else if ((button = target.closest("[data-book-filter]"))) {
      state.bookFilter = button.dataset.bookFilter;
      setPressed("[data-book-filter]", "data-book-filter", state.bookFilter);
      const grid = document.querySelector("#ahp-book-grid");
      if (grid) grid.innerHTML = booksGrid();
    } else if ((button = target.closest("[data-rate-book]"))) {
      const score = Math.max(1, Math.min(5, Number(button.dataset.score)));
      state.bookRatings[button.dataset.rateBook] = score;
      document.querySelectorAll("[data-rate-book]").forEach(star => {
        star.classList.toggle("is-filled", Number(star.dataset.score) <= score);
        star.setAttribute("aria-pressed", String(Number(star.dataset.score) === score));
      });
      const note = document.querySelector("#ahp-rating-note");
      if (note) note.textContent = `Sample rating: ${score} / 5. This is not a real recommendation.`;
    } else if ((button = target.closest("[data-place-id]"))) {
      state.placeId = button.dataset.placeId;
      document.querySelectorAll("[data-place-id]").forEach(pin => {
        const selected = pin.dataset.placeId === state.placeId;
        pin.classList.toggle(pin.classList.contains("map-pin") ? "is-selected" : "is-active", selected);
        pin.setAttribute("aria-pressed", String(selected));
      });
      const detail = document.querySelector("#ahp-place-detail");
      if (detail) detail.innerHTML = placeDetail();
    } else if ((button = target.closest("[data-place-album]"))) {
      openPlaceAlbum(button.dataset.placeAlbum);
    } else if ((button = target.closest("[data-photo-index]"))) {
      openPhoto(Number(button.dataset.photoIndex));
    } else if ((button = target.closest("[data-photo-step]"))) {
      const step = Number(button.dataset.photoStep);
      openPhoto(state.photoIndex + step);
      document.querySelector(`#detail-dialog[open] [data-photo-step="${step}"]`)?.focus({preventScroll:true});
    } else if ((button = target.closest("[data-chapter-id]"))) {
      state.chapterId = button.dataset.chapterId;
      setPressed("[data-chapter-id]", "data-chapter-id", state.chapterId);
      const detail = document.querySelector("#ahp-chapter-detail");
      if (detail) detail.innerHTML = chapterDetail();
      button.closest(".life-event")?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant":"smooth", block:"nearest", inline:"center"});
    } else if (target.closest("[data-next-prompt]")) {
      const prompts = ["What detail would only someone who was there remember?", "What would your past self be surprised to know about you now?", "Who was there with you, and what did they change about the moment?", "What did it feel like before you knew how the story would turn out?"];
      const prompt = document.querySelector("#ahp-chapter-prompt");
      if (prompt) prompt.textContent = prompts[state.promptIndex++ % prompts.length];
    } else if ((button = target.closest("[data-playlist-id]"))) {
      state.playlistId = button.dataset.playlistId;
      const playlist = byId(content.playlists, state.playlistId);
      setPressed("[data-playlist-id]", "data-playlist-id", state.playlistId);
      const selector = document.querySelector(".joel-archive-buttons");
      if (selector) selector.querySelectorAll("button").forEach(b=>{b.classList.toggle("is-active",b.dataset.playlistId===state.playlistId);b.setAttribute("aria-pressed",String(b.dataset.playlistId===state.playlistId));});
      const archive = document.querySelector("#ahp-archive-embed");
      if (archive && playlist) {
        const spotifyId = safeLink(playlist.url).match(/playlist\/([A-Za-z0-9]+)/)?.[1];
        archive.innerHTML = spotifyId ? `<iframe title="Spotify listening archive: ${escape(playlist.title)}" src="https://open.spotify.com/embed/playlist/${spotifyId}?utm_source=generator&theme=0" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>` : `<p>No songs to show yet.</p>`;
        document.querySelector("#ahp-archive-name").textContent=playlist.title;
        const link=document.querySelector("#ahp-archive-link");if(link)link.href=safeLink(playlist.url);
      }
    } else if ((button = target.closest("[data-coffee-temperature]"))) {
      state.temperature = button.dataset.coffeeTemperature === "iced" ? "iced" : "hot";
      setPressed("[data-coffee-temperature]", "data-coffee-temperature", state.temperature);
      const illustration = document.querySelector("#ahp-coffee-art");
      if (illustration) {
        illustration.dataset.temperature = state.temperature;
        illustration.setAttribute("aria-label", `A stylised ${state.temperature} mocha`);
      }
    } else if ((button = target.closest("[data-remove-guest]"))) {
      const saved = saveItems(guestKey, readSaved(guestKey).filter(note => note.id !== button.dataset.removeGuest));
      const notes = document.querySelector("#ahp-guest-notes");
      if (notes) notes.innerHTML = guestNotes();
      const field = document.querySelector("#ahp-guest-name");
      if (field) field.focus({preventScroll: true});
      notify(saved ? "Note removed from this device." : "Note removed for this visit; local saving is unavailable.");
    } else if ((button = target.closest("[data-remove-song]"))) {
      const saved = saveItems(songKey, readSaved(songKey).filter(song => song.id !== button.dataset.removeSong));
      const list = document.querySelector("#ahp-song-list");
      if (list) list.innerHTML = songList();
      const field = document.querySelector("#ahp-song-title");
      if (field) field.focus({preventScroll: true});
      notify(saved ? "Song removed from this device." : "Song removed for this visit; local saving is unavailable.");
    }
  });

  document.addEventListener("keydown", event => {
    const photoDialog = document.querySelector(".photo-dialog");
    if (!photoDialog || !photoDialog.closest("dialog")?.open) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      openPhoto(state.photoIndex + step);
      document.querySelector(`#detail-dialog[open] [data-photo-step="${step}"]`)?.focus({preventScroll:true});
    }
  });

  document.addEventListener("input", event => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      if (event.target.closest("#ahp-guest-form, #ahp-song-form")) event.target.setCustomValidity("");
      if (event.target.id === "ahp-guest-message") {
        const counter = document.querySelector("#ahp-guest-count");
        if (counter) counter.textContent = `${event.target.value.length} / 320`;
      }
    }
  });

  document.addEventListener("submit", event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !["ahp-guest-form", "ahp-song-form"].includes(form.id)) return;
    event.preventDefault();
    const requiredFields = form.id === "ahp-guest-form" ? ["name", "message"] : ["song", "artist"];
    for (const name of requiredFields) {
      const field = form.elements.namedItem(name);
      if (!field.value.trim()) {
        field.setCustomValidity("A few words here, please.");
        field.reportValidity();
        return;
      }
    }
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const value = (name, length) => String(data.get(name) || "").trim().slice(0, length);
    if (form.id === "ahp-guest-form") {
      const notes = readSaved(guestKey);
      if (notes.length >= 30) { notify("This preview holds 30 notes. Remove an old one to make a little room."); return; }
      const entry = {id: newId(), name: value("name", 40), message: value("message", 320), stamp: Object.hasOwn(stamps, data.get("stamp")) ? data.get("stamp") : "star"};
      const saved = saveItems(guestKey, [entry, ...notes]);
      document.querySelector("#ahp-guest-notes").innerHTML = guestNotes();
      form.reset();
      document.querySelector("#ahp-guest-count").textContent = "0 / 320";
      document.querySelector("#ahp-guest-status").textContent = saved ? "Your note is pinned on this device. Thanks for the little hello." : "Your note is here for this visit. This browser blocked local saving.";
      notify(saved ? "A little hello, saved on this device." : "Added for this visit. Local saving is unavailable.");
    } else {
      const songs = readSaved(songKey);
      if (songs.length >= 30) { notify("This preview holds 30 song suggestions. Remove one to add another."); return; }
      const entry = {id: newId(), song: value("song", 120), artist: value("artist", 120), name: value("name", 40), why: value("why", 240)};
      const saved = saveItems(songKey, [entry, ...songs]);
      document.querySelector("#ahp-song-list").innerHTML = songList();
      form.reset();
      document.querySelector("#ahp-song-status").textContent = saved ? "Added to the suggestions on this device. It hasn’t been sent anywhere." : "Added for this visit. This browser blocked local saving.";
      notify(saved ? "Song suggestion saved on this device." : "Added for this visit. Local saving is unavailable.");
    }
  });

  function searchItems() {
    return [
      {title: "A little more me", description: "About, photographs, hobbies, biography, Instagram and LinkedIn.", route: "about"},
      {title: "Emotionally bookmarked", description: "Books, favourite quotes, summaries, ratings and recommendations.", route: "books"},
      {title: "Elsewhere, briefly", description: "Travel map, destinations, photographs and a digital scrapbook.", route: "travel"},
      {title: "A plot in progress", description: "An interactive life timeline: chapters, milestones and memories.", route: "timeline"},
      {title: "You had to be there", description: "Stories hidden in the horizontal timeline.", route: "timeline"},
      {title: "On repeat, with feeling", description: "Playlists, C-pop, Christmas music and song recommendations.", route: "playlists"},
      {title: "The usual, please", description: "The coffee bar, mocha, Thai coffee beans and a little ritual with my sister.", route: "coffee"},
      {title: "Glad you dropped by", description: "The guestbook. Leave a note or a little hello.", route: "guestbook"},
      ...content.books.map(book => ({title: book.title, description: book.author, route: "books"})),
      ...content.chapters.map(chapter => ({title: chapter.label, description: chapter.title, route: "timeline"})),
      ...content.playlists.map(playlist => ({title: playlist.title, description: `${playlist.category} listening archive`, route: "playlists"})),
      ...content.stories.map(story => ({title: story.title, description: story.label, route: "timeline"}))
    ];
  }

  window.AfterHoursPages = {render, mount, searchItems};
})();
