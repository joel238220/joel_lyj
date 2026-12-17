/* Confirmed event details and visual hierarchy for Joel's timeline. */
(function () {
  "use strict";
  const c = window.SITE_CONTENT;
  const chapter = id => c.chapters.find(item => item.id === id);
  const update = (id, fields) => { const item = chapter(id); if (item) Object.assign(item, fields); };
  const moveBefore = (id, anchor) => {
    const current = c.chapters.findIndex(item => item.id === id);
    if (current < 0 || !chapter(anchor)) return;
    const [item] = c.chapters.splice(current, 1);
    c.chapters.splice(c.chapters.findIndex(other => other.id === anchor), 0, item);
  };

  update("friends-2025", {
    label: "Engineering Student Ambassadors farewell",
    title: "a farewell to my ESA seniors",
    body: "A farewell gathering for my seniors in the Engineering Student Ambassadors. A few photographs and a short clip of us together.",
    imageAlt: "Engineering Student Ambassadors together at the seniors' farewell",
    caption: "Together at the Engineering Student Ambassadors seniors' farewell"
  });
  update("sgbc-2026", {
    label: "Final Year Project presentation",
    title: "presenting our Final Year Project",
    body: "Presentation day at the Singapore Green Building Council with my Final Year Project group and our supervisor, Mr Daryl. We also took a group photo with project groups from two other diploma courses.",
    imageAlt: "My Final Year Project group with our supervisor, Mr Daryl",
    caption: "My Final Year Project group and our supervisor, Mr Daryl"
  });
  const sgbc = chapter("sgbc-2026");
  if (sgbc?.album?.[0]) {
    const description = "With two other course groups from the Diploma in Architectural Technology & Building Services (T29) and Diploma in Integrated Facility Management";
    Object.assign(sgbc.album[0], { caption: description, alt: description });
  }
  update("pastries-november-2026", {
    label: "Pastries in Kraków",
    title: "a sweet stop in Kraków",
    body: "A box of pastries from Dobra Pączkarnia with friends during our trip to Kraków, Poland.",
    caption: "Outside Dobra Pączkarnia in Kraków",
    imageAlt: "Friends outside Dobra Pączkarnia in Kraków holding a box of pastries"
  });
  update("plush-november-2026", {
    label: "Jellycats from Berlin",
    title: "a few Jellycats from Berlin",
    body: "A little collection of Jellycats I bought in Berlin.",
    caption: "Jellycats from Berlin",
    imageAlt: "Jellycat plush toys bought in Berlin"
  });
  update("earlier-portrait", {
    label: "Secondary school days",
    title: "a little memory from secondary school",
    date: "Around 2020",
    body: "A group photograph from my secondary school days, around 2020.",
    caption: "A secondary school memory",
    imageAlt: "A group photograph from secondary school"
  });
  moveBefore("earlier-portrait", "europe-2022");
  update("meal-memory", {
    label: "Dinner with my brother",
    title: "dinner with my brother",
    date: "Before my Germany trip · date unknown",
    body: "A dinner with my brother before I left for Germany. I don't remember the exact date.",
    caption: "Dinner with my brother",
    imageAlt: "A photograph of dinner with my brother"
  });
  moveBefore("global-studies", "germany");
  moveBefore("meal-memory", "germany");

  const yep = chapter("yep");
  const airport = chapter("airport-memory");
  if (yep) {
    yep.date = "15 to 28 September 2024";
    yep.album ||= [];
    for (const clip of airport?.album || []) {
      if (!yep.album.some(item => item.src === clip.src)) {
        yep.album.push({...clip, caption: "At the airport with my first YEP group", alt: "Short video of my first YEP group at the airport"});
      }
    }
  }
  c.chapters = c.chapters.filter(item => item.id !== "airport-memory");
  const balanga = c.places.find(item => item.id === "ph-balanga");
  for (const photo of balanga?.photos || []) {
    photo.caption = photo.caption?.replace("15 to 27 September 2024", "15 to 28 September 2024");
  }
  // Keep the substantial milestones and year markers prominent; isolated snaps
  // become lightweight, clickable keepsakes rather than full-size chapters.
  const major = new Set(["birthday-five", "little-sofa", "family-2018", "band-years", "backstage", "global-studies", "now"]);
  for (const item of c.chapters) {
    const media = new Set([item.image, ...(item.album || []).flatMap(photo => [photo.src, photo.clip])].filter(Boolean));
    item.compact = media.size === 1 && !major.has(item.id);
  }
})();
