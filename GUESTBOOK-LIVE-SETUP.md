# Shared guestbook setup

**Current interface (17 December 2026): Freeform constellation board.** Choose Draw and sketch directly on the canvas in contrasting cream ink with a dark outline; there is no signature box or paper card. The default writing view opens closer to the open canvas to the right of the map, with a finer pen for small handwriting. Fit board shows the whole canvas; writing view returns to the closer view. Pan or zoom without losing the draft, undo strokes, clear, or publish. Sticky notes, shapes, emoji, Singapore side map and existing entries remain available. Direct drawings use a compact `[[rv22:ink]]` message storing the drawing's dimensions, pen width and relative stroke coordinates; the existing x/y fields store the world-space anchor. Older drawn and typed signatures still render, now without paper backgrounds. The existing public `guest_notes` table, publishable key, moderation controls and V13 ownership RPC are reused; no schema migration is required. Drawings remain within the 320-character message limit, so intricate sketches may need to be simplified or split into separate drawings. Use a doodle or nickname, not a legal signature. Visitors with a browser-held ownership key may edit, reposition or remove their entries.

**Current website configuration (15 December 2026):** The public Supabase URL and publishable key are configured in GitHub; Joel confirmed that the shared guestbook was working before the V12 interface update. No database migration is required for V12. Existing notes and pins retain their original coordinates and text.

**V12 object placement:** Visitors can choose coloured sticky notes, geometric shapes and emojis, then move the preview around the map. A click locks the draft; clicking the locked draft again unlocks it. A separate Publish action inserts the object into the shared table. A blank name is stored as the conventional value `anonymous` to satisfy the existing name constraint, and omitted from the visible object. Published objects remain immutable for anonymous visitors until the V13 ownership upgrade is installed. Afterwards, only the browser holding a new object's private edit key can update or delete it. The new object type is encoded as a short allowlisted `[[rv12:object-name]]` prefix in the message column, so the existing table, API grants and RLS policies remain unchanged. The frontend removes this prefix when rendering; new entries allow up to 290 characters of message text. In Table Editor the raw prefix may appear. Older clients may temporarily display the prefix until refreshed.

**Live behaviour:** When configured, a published object is posted immediately and appears for other visitors after loading/reloading their page or the automatic ~25-second refresh. No new API keys are needed. V13 ownership requires the one-time migration below.

## V13 ownership upgrade (existing working guestbook)

Run `guestbook-ownership-v13.sql` once in your Supabase project's SQL Editor. It adds a non-public ownership hash column and a narrowly scoped RPC. No existing note or policy is deleted. Refresh the website after it succeeds.

- New posts created after the upgrade can be edited, moved or deleted from the browser that posted them, without a login. The private key is generated locally using browser cryptography and stored in localStorage. The database stores only its SHA-256 digest.
- Clearing site data, changing browser/device or using an incognito session that is closed loses that edit access. The site cannot recover a key. Legacy notes (posted before the upgrade) have no verifiable author key and can only be moderated in the Supabase dashboard.
- The frontend detects whether the upgrade is installed. If it is not, posting continues only after a warning that the object will be non-editable. Never grant unrestricted UPDATE or DELETE to anon.
- No secret key is needed. The public table's existing select/insert grants and moderation policies remain unchanged.

## Setup

1. Create your own account/project at https://supabase.com/ . Confirm its current free-plan eligibility and limits (they may change). Name it something like `joels-reverie-guestbook`.
2. Open **SQL Editor**, paste the contents of `guestbook-schema.sql`, and run it. This creates `public.guest_notes` with row-level security enabled. Anonymous visitors may see visible notes and create new ones, but cannot edit, remove or mark notes hidden.
3. In **Project Settings → API** (or the current **API Keys** page), locate the **Project URL** (`https://YOUR-PROJECT.supabase.co`) and your **publishable / anon** browser key. Do not copy any `service_role`, secret, or management key.
4. Open `guestbook-config.js` and fill in the two values:

   ```js
   window.REVERIE_GUESTBOOK = {
     projectUrl: 'https://YOUR-PROJECT.supabase.co',
     anonKey: 'YOUR_PUBLIC_PUBLISHABLE_OR_ANON_KEY'
   };
   ```

5. Reopen or refresh `index.html` and navigate to **leave a trace**. The status should change to a live shared board. Test by opening the same published website in another browser/device, posting a note and refreshing the other browser.
6. Upload the changed `guestbook-config.js` to the same location in your GitHub Pages repository with the other site files.

**Moderation:** Open Supabase **Table Editor → public.guest_notes** and set `is_hidden` to `true` for abusive messages. You can also delete a row in the Supabase dashboard. The note will disappear on guests' next page load or refresh. Visitors **cannot** delete each other's public notes. With V13 installed, the author can delete a new note only with its private browser-held key. This starter is not an admin dashboard.

## Important before you make the wall public

- **Anonymous posting is intentionally open.** Expect spam, trolling, profanity and links. The SQL limits text length and allowed stamps, but **does not stop automated abuse or bot posting**. Add rate limiting + server-verified CAPTCHA / Turnstile through an Edge Function or similar server endpoint before inviting broad public traffic. Turning on a CAPTCHA in JavaScript alone is not protection.
- Since you requested *instant publishing*, there is no moderation queue. To reduce risk, you could instead approve notes before displaying them; this would require a change to the posting policy and frontend.
- Anyone can see posted notes. Put a short privacy warning on the site (already present in live mode), and do not ask guests to share personal contact details. If this gets popular, write a privacy policy describing the third-party service, retention and deletion options.
- The browser-facing `anon`/publishable key **is public by design** and safe only because of the database's RLS grants. Never place secrets in static frontend source.
- Depending on your provider's plan, free projects may pause after inactivity, hit request limits or be discontinued. That may temporarily disable the guestbook without affecting the rest of the website.

**You can absolutely launch your website on GitHub Pages without turning the live guestbook on yet.** The personal pages, books, memories, timeline and embedded music links all remain available.


