# Turn the constellation wall into a shared guestbook (optional)

**Current website configuration (15 December 2026):** The public Supabase URL and publishable key are configured in GitHub. Shared posting requires the SQL setup below and a successful database connection. Until the table and policies are verified, the live database is unconfirmed. Earlier preview notes remain in each browser's local storage and are not uploaded automatically.

**What V5 supports:** You can connect the same board to a Supabase-hosted Postgres database. When configured, a submitted note is posted immediately and appears for other visitors after loading/reloading their page (or on its automatic ~25-second refresh). The author can leave messages with a nickname, choose a stamp, select a Singapore location or tap the map, and place a sticky note or a dot (with an optional message). **No code changes are required apart from adding your public project URL/key** after executing the included SQL.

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

**Moderation:** Open Supabase **Table Editor → public.guest_notes** and set `is_hidden` to `true` for abusive messages. You can also delete a row in the Supabase dashboard. The note will disappear on guests' next page load or refresh. Visitors **cannot** delete each other's public notes. This starter is not an admin dashboard.

## Important before you make the wall public

- **Anonymous posting is intentionally open.** Expect spam, trolling, profanity and links. The SQL limits text length and allowed stamps, but **does not stop automated abuse or bot posting**. Add rate limiting + server-verified CAPTCHA / Turnstile through an Edge Function or similar server endpoint before inviting broad public traffic. Turning on a CAPTCHA in JavaScript alone is not protection.
- Since you requested *instant publishing*, there is no moderation queue. To reduce risk, you could instead approve notes before displaying them; this would require a change to the posting policy and frontend.
- Anyone can see posted notes. Put a short privacy warning on the site (already present in live mode), and do not ask guests to share personal contact details. If this gets popular, write a privacy policy describing the third-party service, retention and deletion options.
- The browser-facing `anon`/publishable key **is public by design** and safe only because of the database's RLS grants. Never place secrets in static frontend source.
- Depending on your provider's plan, free projects may pause after inactivity, hit request limits or be discontinued. That may temporarily disable the guestbook without affecting the rest of the website.

**You can absolutely launch your website on GitHub Pages without turning the live guestbook on yet.** The personal pages, books, memories, timeline and embedded music links all remain available.
