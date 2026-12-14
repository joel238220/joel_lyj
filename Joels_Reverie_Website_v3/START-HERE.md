# joel's rêverie. — VERSION 3

A fully static, personal website for Joel Lee Yi Jie. This version incorporates Joel's own photographs, key memories, reading notebook, Spotify archive links, social profiles, coffee place, and piano recording. The timeline and constellation wall are full-width, page-sized destinations rather than small embedded panels.

## Try it

1. **Extract** the ZIP first. Keep `index.html`, all `.css` and `.js` files, and `assets/` in the same folder structure.
2. Double-click `index.html` to open it in a browser. For local storage and media, a local development server may work more reliably (in VS Code, use a local server extension; or from the extracted folder run `python -m http.server 8000` and visit `http://localhost:8000`). No build system is needed.
3. Explore the homepage and the **little pleasures** dropdown (travel, books, coffee and music). Click **a little more me** for the real biography and photographs.
4. Open **the plot so far**. Drag, swipe or use the arrow buttons to travel through seven real chapters. Choose a photograph or a charm to read its story; the Outward Bound chapter includes Joel's real video.
5. Open **leave a trace**, where the entire page is a zoomable/pannable constellation wall. Pin a note, choose a stamp or try a prompt; see the guestbook explanation below.
6. Under **emotionally bookmarked**, read eight real book titles, including Joel's four handwritten reviews with 7/10, 6/10, 6/10 and 7/10 ratings. Unreviewed books show no invented rating.
7. Under **on repeat, with feeling**, use the Spotify listening-archive selector. Spotify content is embedded from the URLs Joel supplied; Spotify may require visitors to sign in or playlists to be accessible.
8. Press the sound control at the bottom right and choose **Joel playing piano** to hear his Bach Aria (BWV 828) performance. Press play to start; browsers do not autoplay audio.
9. Try the phone layout, theme switching and search (Ctrl/Cmd + K).

## What's inside

- `index.html` — homepage, navigation, hero, scroll journey, footer, overlays.
- `content.js` — Joel's biography, book reviews, map locations, timeline, story details, Spotify links, coffee and socials. **Start here for content edits.**
- `pages.js`, `app.js`, `board.js` — interactive pages, navigation/scroll/ambient sound, and guestbook interactions.
- `styles.css`, `pages.css`, `reverie.css`, `joel-v3.css` — styling layers, with V3 changes last.
- `guestbook-config.js` — *empty by default*, for an optional live public guestbook database.
- `guestbook-schema.sql`, `GUESTBOOK-LIVE-SETUP.md` — optional database schema and setup.
- `assets/photos/` — optimized copies of Joel's supplied photographs and reading-notebook pages.
- `assets/media/` — web-friendly compressed copies of the user's Outward Bound and piano recordings, plus piano-only audio.
- `assets/ASSET-CREDITS.md` — font, background, media and map attribution/safety notes.
- `MAKE-IT-YOURS.md` — content/launch checklist.

## Live guestbook: important distinction

**The board does not publish shared messages until you configure your own database.** In this ZIP it is a browser-local demonstration. You requested instant public posting; the optional Supabase integration is prepared and explained in `GUESTBOOK-LIVE-SETUP.md`. Please read its anti-spam and moderation warning before enabling anonymous submissions.

## Hosting on GitHub Pages for free

1. Create a public GitHub repository called `YOURUSERNAME.github.io`, matching your actual GitHub username.
2. Upload the **extracted contents**, not the ZIP. `index.html` must be at the repository root.
3. Open repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`.
4. Visit `https://YOURUSERNAME.github.io/` when deployment completes. The site is accessible without running your computer.

Official instructions: https://docs.github.com/en/pages/quickstart

**Public repository means public source and public photos**. Keep sensitive information/passwords out of your files. The site uses an age that automatically changes each November 11, without printing a birthday on the site. Because the calculator is in JavaScript, someone who inspects your source code could infer your birth date. If you want it genuinely hidden, a static JavaScript age calculator isn't the right solution.

The draft intentionally contains `<meta name="robots" content="noindex, nofollow">` until Joel approves public search indexing. **This is not access control**—anyone with a public GitHub Pages link can still open the site.

## Publication checklist

- Confirm that every group photograph is okay to post publicly, including the names/photographs of friends and teachers.
- **Replace the original red-lounge visual reference with an image you own or have reuse permission for.** Its photographer/licence is unknown.
- Confirm piano/composition recordings, concert and backstage material can be shared publicly.
- Confirm the Spotify archive playlists are visible when opened by a visitor not signed into your account; use the direct link if an embed fails.
- Replace any mistaken dates, titles or captions in `content.js` with Joel's final wording.
- If enabling public guestbook posting, set up moderation and spam protections before sharing the link widely.

This website is editable forever. Make changes to `content.js` for text and photos, then re-upload modified files to your GitHub repository.
