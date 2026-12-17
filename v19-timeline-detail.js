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

  const june = chapter("june-2024");
  if (june) {
    const sentosa = june.album?.find(item => item.src.endsWith("memory-018.webp"));
    const ubin = june.album?.find(item => item.src.endsWith("memory-019.webp"));
    Object.assign(june, {
      label: "My first Music Vox performance",
      title: "my first performance at TP",
      body: "My band during the Music Vox induction camp. This was my first performance at Temasek Polytechnic.",
      imageAlt: "My band together on stage during the Music Vox induction camp",
      caption: "My Music Vox induction camp band",
      album: (june.album || []).filter(item => item !== sentosa && item !== ubin)
    });
    const newMemories = [];
    if (sentosa) newMemories.push({
      id: "nyp-sentosa-2024",
      label: "Back with NYP at Sentosa",
      title: "back with NYP for a day",
      date: "June 2024",
      body: "Even though I was already a TP student, I went back for an NYP event. We visited Sentosa and walked around the hill, where we saw some historic military displays.",
      image: sentosa.src, imageFull: sentosa.src,
      caption: "With the NYP group at Sentosa",
      imageAlt: "A group photograph at Sentosa during an NYP event",
      cropReady: true, storyIds: [], album: []
    });
    if (ubin) newMemories.push({
      id: "sustig-pulau-ubin-2024",
      label: "SUSTIG at Pulau Ubin",
      title: "a little day with SUSTIG",
      date: "June 2024",
      body: "An event at Pulau Ubin with the Sustainability Interest Group (SUSTIG). I helped run the game booths for families who followed the trail and ended at our station.",
      image: ubin.src, imageFull: ubin.src,
      caption: "Together with SUSTIG at Pulau Ubin",
      imageAlt: "Sustainability Interest Group volunteers at Pulau Ubin",
      cropReady: true, storyIds: [], album: []
    });
    c.chapters.splice(c.chapters.indexOf(june) + 1, 0, ...newMemories);
  }

  const asset = name => "assets/photos/timeline/yep/" + name;
  const still = (name, caption, alt = caption) => ({
    src: asset(name + ".webp"), caption, alt
  });
  const shortClip = (name, caption) => ({
    ...still(name, caption, "Short video: " + caption),
    clip: asset(name + ".mp4")
  });
  const yep = chapter("yep");
  const airport = chapter("airport-memory");
  const firstTripAirport = (airport?.album || []).map(clip => ({
    ...clip, caption: "At the airport with my first YEP group",
    alt: "Short video of my first YEP group at the airport"
  }));
  const vietnam = {
    id: "yep-vietnam-2023",
    label: "First YEP · Vietnam",
    title: "my first YEP, in Vietnam",
    date: "October 2023",
    body: "My first Youth Expedition Programme took me to Vietnam in October 2023. We stayed in Nui Tuong and visited Ho Chi Minh City. These are some of my memories of the people, places and activities we experienced together.",
    image: asset("vietnam-group.webp"),
    imageFull: asset("vietnam-group.webp"),
    imageAlt: "Group photograph with my first Youth Expedition Programme team in Vietnam",
    caption: "My first YEP group in Vietnam",
    cropReady: true,
    storyIds: [],
    album: [
      still("vietnam-departure", "Ready for the journey"),
      ...firstTripAirport,
      still("vietnam-airport", "A quick photo at the airport"),
      still("vietnam-working-together", "Working together"),
      still("vietnam-around-the-table", "A moment around the table"),
      still("vietnam-evening-gathering", "An evening together"),
      shortClip("vietnam-clip-group-activity", "A moment indoors with the group"),
      still("vietnam-forest-walk", "Out in the forest"),
      still("vietnam-giant-tree", "Together beside a giant tree"),
      shortClip("vietnam-clip-forest-walk", "Along the forest walkway"),
      still("vietnam-outdoors", "A group moment outdoors"),
      still("vietnam-under-the-shade", "Together in the shade"),
      shortClip("vietnam-clip-outdoors", "A little group moment outdoors"),
      still("vietnam-cycling", "Cycling through the village"),
      shortClip("vietnam-clip-cycling", "On the road together"),
      still("vietnam-garden", "A little garden and a big sky"),
      still("vietnam-countryside", "Overlooking the countryside"),
      still("vietnam-swing", "A group photo on the swing"),
      still("vietnam-out-together", "A photograph together"),
      still("vietnam-meal", "A meal together"),
      still("vietnam-city-streets", "A glimpse of Ho Chi Minh City")
    ]
  };
  if (!chapter(vietnam.id)) {
    const next = c.chapters.findIndex(item => item.id === "june-2024");
    c.chapters.splice(next < 0 ? c.chapters.length : next, 0, vietnam);
  }
  if (yep) {
    yep.label = "Second YEP · Philippines";
    yep.date = "15 to 28 September 2024";
    yep.body = yep.body.replace("my first Youth Expedition Programme", "my second Youth Expedition Programme");
    yep.caption = "My second YEP, Abucay, Bataan, Philippines";
    addPhilippinesPhotos();
  }
  function addPhilippinesPhotos() {
    // The airport memory belongs with the Vietnam trip rather than this chapter.
    yep.album = (yep.album || []).filter(item => item.src !== "assets/photos/timeline/added/memory-059.webp");
    yep.album.push(
      still("philippines-outside", "A photograph together in the sunshine"),
      still("philippines-presentation", "Sharing a presentation"),
      still("philippines-market-aisle", "Through the market"),
      still("philippines-camera-moment", "A little camera moment"),
      still("philippines-group-at-steps", "Together at the steps"),
      still("philippines-group-viewpoint", "A group photo at the viewpoint"),
      still("philippines-monument-in-mist", "The monument disappearing into mist"),
      still("philippines-friends-at-monument", "With friends near the monument"),
      still("philippines-winding-road", "A quiet road through the hills"),
      still("philippines-outdoor-gathering", "Sitting together among the trees"),
      still("philippines-back-to-the-bus", "Back to the bus"),
      still("philippines-walking-together", "Walking together")
    );
  }
  const mainYEPStory = c.stories.find(item => item.id === "yep-2024");
  if (mainYEPStory) {
    mainYEPStory.label = "Second YEP · Abucay, Bataan, Philippines";
    mainYEPStory.body = mainYEPStory.body.replace("my first YEP", "my second YEP");
  }
  c.chapters = c.chapters.filter(item => item.id !== "airport-memory");
  const balanga = c.places.find(item => item.id === "ph-balanga");
  for (const photo of balanga?.photos || []) {
    photo.caption = photo.caption?.replace("15 to 27 September 2024", "15 to 28 September 2024");
  }
  if (balanga) balanga.note = "Balanga, Bataan. My second Youth Expedition Programme in September 2024 took place in nearby Abucay.";
  const teamTemasek = chapter("team-temasek-2025");
  const polyForum = chapter("polytechnic-forum");
  if (teamTemasek) {
    Object.assign(teamTemasek, {
      label: "My first solo event",
      title: "my first solo event",
      body: "My first solo event, with Team Temasek in our purple shirts.",
      caption: "Team Temasek at my first solo event",
      imageAlt: "Team Temasek group photograph at my first solo event"
    });
    const strip = teamTemasek.album?.find(item => item.src.endsWith("memory-012.webp"));
    if (strip && polyForum) {
      polyForum.album ||= [];
      if (!polyForum.album.some(item => item.src === strip.src)) {
        polyForum.album.push({...strip, caption: "SYLP at Polytechnic Forum", alt: "Three photo booth frames from SYLP at Polytechnic Forum"});
      }
      teamTemasek.album = teamTemasek.album.filter(item => item !== strip);
    }
  }

  // Refresh the featured photographs using the existing curated event albums.
  const replacePlacePhoto = (id, original, src, caption, alt = caption) => {
    const place = c.places.find(item => item.id === id);
    if (!place) return;
    place.photos = (place.photos || []).map(photo =>
      photo.src === original ? {...photo, src, caption, alt} : photo
    );
  };
  replacePlacePhoto("hongkong", "assets/photos/obhk-still.webp",
    "assets/photos/timeline/albums/ob-hk-18-0367.webp",
    "Getting the kayaks ready", "Outward Bound Hong Kong participants getting kayaks ready by the shore");
  replacePlacePhoto("th-khao-yai", "assets/photos/timeline/khao-yai-green.webp",
    "assets/photos/timeline/albums/khao-yai-2025-40-0065.webp",
    "Green hills in Khao Yai", "A view across the green hills in Khao Yai");
  replacePlacePhoto("germany", "assets/photos/joel-hike.webp",
    "assets/photos/timeline/albums/germany-23-0061.webp",
    "Along the river (from my Germany chapter)", "A riverside cityscape from my Germany chapter");
  replacePlacePhoto("germany", "assets/photos/joel-little-adventure.webp",
    "assets/photos/timeline/albums/germany-26-0034.webp",
    "The last light (from my Germany chapter)", "Sunset over the hills during my Germany chapter");

  const khaoYaiStory = c.stories.find(item => item.id === "archive-khao-yai");
  if (khaoYaiStory) khaoYaiStory.image = "assets/photos/timeline/albums/khao-yai-2025-40-0065.webp";

  if (!c.stories.some(item => item.id === "yep-vietnam-story")) {
    c.stories.push({
      id: "yep-vietnam-story",
      title: "my first YEP in Vietnam",
      label: "Vietnam · October 2023",
      body: vietnam.body,
      image: vietnam.image,
      kind: "camera",
      photos: vietnam.album.filter(item => [
        "vietnam-working-together.webp",
        "vietnam-giant-tree.webp",
        "vietnam-swing.webp"
      ].some(name => item.src.endsWith(name)))
    });
    vietnam.storyIds = [...(vietnam.storyIds || []), "yep-vietnam-story"];
  }

  // Keep the substantial milestones and year markers prominent; isolated snaps
  // become lightweight, clickable keepsakes rather than full-size chapters.
  const major = new Set(["birthday-five", "little-sofa", "family-2018", "band-years", "june-2024", "backstage", "global-studies", "now"]);
  const smallEvents = new Set(["robotics-2026", "sgbc-2026", "team-temasek-2025"]);
  for (const item of c.chapters) {
    const media = new Set([item.image, ...(item.album || []).flatMap(photo => [photo.src, photo.clip])].filter(Boolean));
    item.compact = smallEvents.has(item.id) || (media.size === 1 && !major.has(item.id));
  }
})();
