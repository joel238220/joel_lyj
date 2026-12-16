/* A small, selected set of timeline photographs. No new videos or archive dumps. */
(() => {
  'use strict';
  const c = window.SITE_CONTENT;
  if (!c || !Array.isArray(c.chapters) || !Array.isArray(c.stories)) return;
  const base = 'assets/photos/timeline/selected/';
  const photo = (name, caption, alt) => ({src: base + name + '.webp', caption, alt});
  const chapter = id => c.chapters.find(ch => ch.id === id);
  const story = id => c.stories.find(s => s.id === id);
  function appendPhotos(id, photos) {
    const s = story(id);
    if (!s) return;
    s.photos = [...(s.photos || [])];
    for (const p of photos) {
      if (!s.photos.some(existing => existing.src === p.src)) s.photos.push(p);
    }
  }
  function addStory(chapterId, item) {
    const ch = chapter(chapterId);
    if (!ch) return;
    if (!story(item.id)) c.stories.push(item);
    ch.storyIds = ch.storyIds || [];
    if (!ch.storyIds.includes(item.id)) ch.storyIds.push(item.id);
  }

  addStory('korea-2025', {
    id: 'korea-beneath-the-blossoms', title: 'under the blossoms',
    label: 'Korea · March 2025', kind: 'camera',
    body: 'A rainy afternoon and a road almost completely covered by blossoms.',
    photos: [photo('korea-blossoms', 'a little spring rain', 'Flowering trees arch over a rainy road')]
  });

  appendPhotos('changed-the-plot', [
    photo('ob-hk-misty-hills', 'a little higher into the mist', 'Clouds over green hills in Hong Kong'),
    photo('ob-hk-camp-meal', 'dinner, outdoors', 'A bowl of pasta and sausages from the expedition album')
  ]);
  appendPhotos('school-last-note', [
    photo('last-band-arena', 'one more time, from the stands', 'Marching band in formation inside an arena')
  ]);
  appendPhotos('germany-growth', [
    photo('frankfurt-arrival', 'a new chapter begins', 'Frankfurt Airport terminal and aircraft at dusk')
  ]);

  const detours = [
    {
      id: 'cologne-2026', label: 'A day in Cologne',
      title: 'looking up, and up', date: '26 September 2026',
      body: 'A little photograph from Cologne: the cathedral spires against the blue sky.',
      image: base + 'cologne-spires.webp', caption: 'looking up at Cologne Cathedral',
      imageAlt: 'The two Gothic spires of Cologne Cathedral from below', cropReady: true, storyIds: []
    },
    {
      id: 'munich-oktoberfest-2026', label: 'Oktoberfest, Munich',
      title: 'a little more colour', date: '30 September 2026',
      body: 'From the Oktoberfest album in Munich, a snapshot of the fairground rides.',
      image: base + 'munich-festival.webp', caption: 'loops against the sky',
      imageAlt: 'Colourful roller coaster loops in bright afternoon sunshine', cropReady: true, storyIds: []
    },
    {
      id: 'vienna-2026', label: 'A coffee stop in Vienna',
      title: 'a little pause in Vienna', date: '7 October 2026',
      body: 'A small moment from the Vienna trip: coffee on the table.',
      image: base + 'vienna-coffee.webp', caption: 'a little coffee stop',
      imageAlt: 'Coffee cups on a small round café table', cropReady: true, storyIds: []
    }
  ];
  const additions = detours.filter(ch => !chapter(ch.id));
  const germanyIndex = c.chapters.findIndex(ch => ch.id === 'germany');
  const nowIndex = c.chapters.findIndex(ch => ch.id === 'now');
  c.chapters.splice(germanyIndex >= 0 ? germanyIndex + 1 : nowIndex >= 0 ? nowIndex : c.chapters.length, 0, ...additions);
})();
