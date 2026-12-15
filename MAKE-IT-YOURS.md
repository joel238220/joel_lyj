# Making joel's rêverie. even more you

This version already contains real material from Joel's December 2026 messages. These are **the next things to add**, not missing prerequisites to test the site.

## More details worth collecting

- **A main portrait choice**: the current hero keeps the red-lounge aesthetic, with Joel's outdoor portrait in About. Choose whether the next version should bring his photograph into the first screen or keep the cinematic lounge image.
- **Life timeline**: optionally specify exact year/dates for the four school band years, the NYP-to-TP transition, and awards performance. The website avoids guessing where dates weren't given.
- **Hong Kong**: the full compressed 2026 video is included. Add a favourite photo, a funny food moment, the hardest night, or what you learnt if you'd like the chapter to read like a travel essay.
- **Concert**: the JJ Lin event and Joel's mum are already part of the timeline. Add the song or moment you remember most.
- **Last school band show**: the 25 April 2026 photo is already included. Add a favourite memory from the four years of rehearsals.
- **Reading**: the eight titles are in. Four books have handwritten 6/10 or 7/10 reviews; the others intentionally have no ratings/summary. Add reviews whenever you finish writing them.
- **Travel scrapbook**: the map starts with Singapore, Germany, Thailand and Hong Kong. Add your visited places in `content.js` with accurate coordinates, photos and captions. Do not mistake sample or story photos for a real location.
- **Music**: the eight Spotify archive links are saved. If you want individual tracks/cards, send 5–15 track titles/artist names or a Spotify export; playlist contents were not independently read, so nothing is invented.
- **Coffee**: Omise Cafe at Chatuchak Section 4, Bangkok, and mocha are in the site. Add the exact beans and a photo when you know them.
- **Socials**: Instagram, LinkedIn and Lekondo have your supplied URLs. Test each one before publishing.

## Easy edits

All biography, books, map pins, chapters, memory details and Spotify links are in the structured JavaScript object in **`content.js`**. Preserve its commas, quotes and braces when editing. Images are referenced by relative file paths inside `assets/photos/`; add your new photo there and change the corresponding path in `content.js`.

To add a new timeline chapter, copy an existing object in the `chapters` array, change `id` (it must be unique), `label`, `date`, `body`, `image`, `sticker`, and optionally `storyIds`. Ensure its related stories are present in `stories` if you want clickable charm stories.

For shared public guestbook notes, follow `GUESTBOOK-LIVE-SETUP.md`. The static file alone cannot synchronize notes across visitors.

## Design palette

- Midnight blue background, soft electric blue details, **Vermillion Renewal `#CA0123`** accents.
- Cormorant Garamond for editorial headlines, Literata and Fraunces for reading, Caveat for handwritten asides.
- Motion is optional for visitors who have a reduced-motion preference.
- Footer signature: **“brewed my mocha, writing my coda”**.

The goal: a living digital scrapbook—**not** a formal CV.
