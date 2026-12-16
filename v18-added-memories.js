/* Additional photographs and clips selected by Joel, December 2026. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;if(!c?.chapters)return;
  const byId=id=>c.chapters.find(ch=>ch.id===id);
  const addedAlbums={
  "nyp": [
    {
      "src": "assets/photos/timeline/added/memory-020.webp",
      "caption": "A classroom selfie",
      "alt": "A classroom selfie"
    },
    {
      "src": "assets/photos/timeline/added/memory-022.webp",
      "caption": "One more group photo after dark",
      "alt": "One more group photo after dark"
    }
  ],
  "amsterdam-2026": [
    {
      "src": "assets/photos/timeline/added/memory-003.webp",
      "caption": "Together at Dam Square",
      "alt": "Together at Dam Square"
    },
    {
      "src": "assets/photos/timeline/added/memory-058.webp",
      "caption": "A moment by the water",
      "alt": "Short silent video: A moment by the water",
      "clip": "assets/photos/timeline/added/memory-058.mp4"
    }
  ],
  "polytechnic-forum": [
    {
      "src": "assets/photos/timeline/added/memory-015.webp",
      "caption": "A candid moment in the hall",
      "alt": "A candid moment in the hall"
    },
    {
      "src": "assets/photos/timeline/added/memory-049.webp",
      "caption": "Tea break",
      "alt": "Short silent video: Tea break",
      "clip": "assets/photos/timeline/added/memory-049.mp4"
    },
    {
      "src": "assets/photos/timeline/added/memory-050.webp",
      "caption": "Poly Forum 2025 in a few frames",
      "alt": "Short silent video: Poly Forum 2025 in a few frames",
      "clip": "assets/photos/timeline/added/memory-050.mp4"
    }
  ],
  "chingay-2026": [
    {
      "src": "assets/photos/timeline/added/memory-028.webp",
      "caption": "A moment beside the floats",
      "alt": "A moment beside the floats"
    },
    {
      "src": "assets/photos/timeline/added/memory-004.webp",
      "caption": "Another selfie on the outdoor track",
      "alt": "Another selfie on the outdoor track"
    },
    {
      "src": "assets/photos/timeline/added/memory-029.webp",
      "caption": "The crowd and lights",
      "alt": "The crowd and lights"
    },
    {
      "src": "assets/photos/timeline/added/memory-030.webp",
      "caption": "In costume on the track",
      "alt": "In costume on the track"
    },
    {
      "src": "assets/photos/timeline/added/memory-032.webp",
      "caption": "Make your wish with Chingay",
      "alt": "Make your wish with Chingay"
    },
    {
      "src": "assets/photos/timeline/added/memory-051.webp",
      "caption": "Dancing alongside the floats",
      "alt": "Short silent video: Dancing alongside the floats",
      "clip": "assets/photos/timeline/added/memory-051.mp4"
    },
    {
      "src": "assets/photos/timeline/added/memory-052.webp",
      "caption": "A second moment from the performance",
      "alt": "Short silent video: A second moment from the performance",
      "clip": "assets/photos/timeline/added/memory-052.mp4"
    },
    {
      "src": "assets/photos/timeline/added/memory-053.webp",
      "caption": "Colourful floats passing by",
      "alt": "Short silent video: Colourful floats passing by",
      "clip": "assets/photos/timeline/added/memory-053.mp4"
    },
    {
      "src": "assets/photos/timeline/added/memory-054.webp",
      "caption": "Getting ready between performances",
      "alt": "Short silent video: Getting ready between performances",
      "clip": "assets/photos/timeline/added/memory-054.mp4"
    },
    {
      "src": "assets/photos/timeline/added/memory-055.webp",
      "caption": "A look at the rehearsal area",
      "alt": "Short silent video: A look at the rehearsal area",
      "clip": "assets/photos/timeline/added/memory-055.mp4"
    },
    {
      "src": "assets/photos/timeline/added/memory-056.webp",
      "caption": "Together in costume after dark",
      "alt": "Short silent video: Together in costume after dark",
      "clip": "assets/photos/timeline/added/memory-056.mp4"
    }
  ],
  "cologne-2026": [
    {
      "src": "assets/photos/timeline/added/memory-038.webp",
      "caption": "Together outside Cologne Cathedral",
      "alt": "Together outside Cologne Cathedral"
    },
    {
      "src": "assets/photos/timeline/added/memory-039.webp",
      "caption": "A little rest by the old town",
      "alt": "A little rest by the old town"
    }
  ],
  "munich-oktoberfest-2026": [
    {
      "src": "assets/photos/timeline/added/memory-041.webp",
      "caption": "An Oktoberfest selfie after dark",
      "alt": "An Oktoberfest selfie after dark"
    },
    {
      "src": "assets/photos/timeline/added/memory-042.webp",
      "caption": "Together at the festival",
      "alt": "Together at the festival"
    }
  ]
};
  const chapters=[
  {
    "id": "june-2024",
    "before": "yep",
    "label": "June 2024 memories",
    "title": "a few moments together",
    "date": "June 2024",
    "body": "A few photographs from June 2024, from a group on stage to moments outdoors.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-006.webp",
        "caption": "Together on stage",
        "alt": "Together on stage"
      },
      {
        "src": "assets/photos/timeline/added/memory-018.webp",
        "caption": "A group photo outdoors",
        "alt": "A group photo outdoors"
      },
      {
        "src": "assets/photos/timeline/added/memory-019.webp",
        "caption": "Everyone together under the canopy",
        "alt": "Everyone together under the canopy"
      }
    ]
  },
  {
    "id": "classroom-mar-2025",
    "before": "korea-2025",
    "label": "Classroom memories",
    "title": "one more classroom selfie",
    "date": "14 March 2025",
    "body": "A candid photo with friends in a classroom.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-010.webp",
        "caption": "A classroom selfie",
        "alt": "A classroom selfie"
      }
    ]
  },
  {
    "id": "team-temasek-2025",
    "before": "korea-2025",
    "label": "Team Temasek",
    "title": "a little team spirit",
    "date": "March 2025",
    "body": "A group photograph in Team Temasek shirts and a playful photo booth strip.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-011.webp",
        "caption": "Team Temasek together",
        "alt": "Team Temasek together"
      },
      {
        "src": "assets/photos/timeline/added/memory-012.webp",
        "caption": "Three frames in the photo booth",
        "alt": "Three frames in the photo booth"
      }
    ]
  },
  {
    "id": "friends-2025",
    "before": "family-portrait",
    "label": "Friends together",
    "title": "one more frame together",
    "date": "2025",
    "body": "A few versions of a group photograph and a short clip of everyone together.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-005.webp",
        "caption": "Everyone together",
        "alt": "Everyone together"
      },
      {
        "src": "assets/photos/timeline/added/memory-013.webp",
        "caption": "A wider view of the group",
        "alt": "A wider view of the group"
      },
      {
        "src": "assets/photos/timeline/added/memory-014.webp",
        "caption": "Another frame of the group",
        "alt": "Another frame of the group"
      },
      {
        "src": "assets/photos/timeline/added/memory-048.webp",
        "caption": "A little group video",
        "alt": "Short silent video: A little group video",
        "clip": "assets/photos/timeline/added/memory-048.mp4"
      }
    ]
  },
  {
    "id": "stage-july-2025",
    "before": "polytechnic-forum",
    "label": "A moment on stage",
    "title": "a little victory pose",
    "date": "July 2025",
    "body": "A moment on stage, holding a red folder overhead.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-023.webp",
        "caption": "The victory pose",
        "alt": "The victory pose"
      }
    ]
  },
  {
    "id": "lecture-october-2025",
    "before": "backstage",
    "label": "Lecture hall memories",
    "title": "a room full of familiar faces",
    "date": "13 October 2025",
    "body": "A selfie with the class from the front of the lecture hall.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-016.webp",
        "caption": "From the front of the lecture hall",
        "alt": "From the front of the lecture hall"
      }
    ]
  },
  {
    "id": "esc-agm-2025",
    "before": "engineering-show-2026",
    "label": "ESC Annual General Meeting",
    "title": "ESC 25/26 annual general meeting",
    "date": "2025",
    "body": "Photographs and a collage from the ESC 25/26 Annual General Meeting, along with a group gathering around a cake and flowers.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-008.webp",
        "caption": "The ESC 25/26 group",
        "alt": "The ESC 25/26 group"
      },
      {
        "src": "assets/photos/timeline/added/memory-001.webp",
        "caption": "A collage of the annual general meeting",
        "alt": "A collage of the annual general meeting"
      },
      {
        "src": "assets/photos/timeline/added/memory-026.webp",
        "caption": "Around the table with flowers",
        "alt": "Around the table with flowers"
      },
      {
        "src": "assets/photos/timeline/added/memory-027.webp",
        "caption": "One more photo together",
        "alt": "One more photo together"
      }
    ]
  },
  {
    "id": "sgbc-2026",
    "before": "germany",
    "label": "Singapore Green Building Council",
    "title": "a day at the Green Building Council",
    "date": "19 August 2026",
    "body": "A couple of photographs from the visit to the Singapore Green Building Council.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-002.webp",
        "caption": "Together at the Singapore Green Building Council",
        "alt": "Together at the Singapore Green Building Council"
      },
      {
        "src": "assets/photos/timeline/added/memory-033.webp",
        "caption": "The SGBC group photograph",
        "alt": "The SGBC group photograph"
      }
    ]
  },
  {
    "id": "september-friends-2026",
    "before": "germany",
    "label": "September with friends",
    "title": "a little time together before September travels",
    "date": "10 September 2026",
    "body": "A couple of selfies and a moment together around the table.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-034.webp",
        "caption": "Together at the table",
        "alt": "Together at the table"
      },
      {
        "src": "assets/photos/timeline/added/memory-024.webp",
        "caption": "A selfie indoors",
        "alt": "A selfie indoors"
      }
    ]
  },
  {
    "id": "koblenz-2026",
    "before": "cologne-2026",
    "label": "Koblenz",
    "title": "by the monument in Koblenz",
    "date": "25 September 2026",
    "body": "Two views of the day in Koblenz at the Deutsches Eck monument.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-035.webp",
        "caption": "Together at Deutsches Eck",
        "alt": "Together at Deutsches Eck"
      },
      {
        "src": "assets/photos/timeline/added/memory-036.webp",
        "caption": "Another view of the monument",
        "alt": "Another view of the monument"
      }
    ]
  },
  {
    "id": "bratislava-2026",
    "before": "vienna-2026",
    "label": "Bratislava",
    "title": "a little blue church",
    "date": "6 October 2026",
    "body": "A photograph together outside the Blue Church in Bratislava.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-043.webp",
        "caption": "Outside the Blue Church",
        "alt": "Outside the Blue Church"
      }
    ]
  },
  {
    "id": "budapest-2026",
    "before": "october-detour-2026",
    "label": "Budapest",
    "title": "a day in Budapest",
    "date": "8 October 2026",
    "body": "Two photographs from Budapest, with its architecture in the background.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-044.webp",
        "caption": "In front of the Hungarian Parliament Building",
        "alt": "In front of the Hungarian Parliament Building"
      },
      {
        "src": "assets/photos/timeline/added/memory-025.webp",
        "caption": "Together at Buda Castle",
        "alt": "Together at Buda Castle"
      }
    ]
  },
  {
    "id": "prague-old-town-2026",
    "before": "october-detour-2026",
    "label": "Prague Old Town",
    "title": "a day in the old town of Prague",
    "date": "9 October 2026",
    "body": "Two photographs together in Prague’s Old Town Square, the day before the National Technical Museum visit.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-045.webp",
        "caption": "The Old Town Hall in the background",
        "alt": "The Old Town Hall in the background"
      },
      {
        "src": "assets/photos/timeline/added/memory-046.webp",
        "caption": "Another frame in Old Town Square",
        "alt": "Another frame in Old Town Square"
      }
    ]
  },
  {
    "id": "dinner-october-2026",
    "before": "november-detour-2026",
    "label": "A dinner together",
    "title": "around the dinner table",
    "date": "21 October 2026",
    "body": "A moment together around the dinner table.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-037.webp",
        "caption": "Dinner together",
        "alt": "Dinner together"
      }
    ]
  },
  {
    "id": "pastries-november-2026",
    "before": "november-detour-2026",
    "label": "A pastry stop",
    "title": "a box full of something sweet",
    "date": "3 November 2026",
    "body": "A couple of photos with a box of pastries from Dobra Pączkarnia.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-047.webp",
        "caption": "Outside Dobra Pączkarnia",
        "alt": "Outside Dobra Pączkarnia"
      },
      {
        "src": "assets/photos/timeline/added/memory-031.webp",
        "caption": "A box of pastries to share",
        "alt": "A box of pastries to share"
      }
    ]
  },
  {
    "id": "plush-november-2026",
    "before": "december-detour-2026",
    "label": "Little companions",
    "title": "a few little companions",
    "date": "5 November 2026",
    "body": "A little collection of plush toys and shopping bags.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-007.webp",
        "caption": "A few soft companions",
        "alt": "A few soft companions"
      }
    ]
  },
  {
    "id": "earlier-portrait",
    "before": "now",
    "label": "An earlier photograph",
    "title": "an earlier little group portrait",
    "date": "Date not recorded",
    "body": "An earlier group photograph from the album.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-017.webp",
        "caption": "Together in one frame",
        "alt": "Together in one frame"
      }
    ]
  },
  {
    "id": "meal-memory",
    "before": "now",
    "label": "A meal out",
    "title": "a little pause for lunch",
    "date": "Date not recorded",
    "body": "A photograph of a meal out, with a table full of food.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-009.webp",
        "caption": "At the lunch table",
        "alt": "At the lunch table"
      }
    ]
  },
  {
    "id": "airport-memory",
    "before": "now",
    "label": "At the airport",
    "title": "one more group memory before a journey",
    "date": "Date not recorded",
    "body": "A short group clip at an airport terminal.",
    "photos": [
      {
        "src": "assets/photos/timeline/added/memory-059.webp",
        "caption": "A little group video at the terminal",
        "alt": "Short silent video: A little group video at the terminal",
        "clip": "assets/photos/timeline/added/memory-059.mp4"
      }
    ]
  }
];
  function append(ch,items){
    const old=ch.album||[];
    const seen=new Set([ch.image,ch.imageFull,...old.map(p=>p.src)].filter(Boolean));
    for(const p of items){
      if(!seen.has(p.src)||p.clip&&!old.some(q=>q.clip===p.clip)){old.push(p);seen.add(p.src);}
    }
    ch.album=old;
  }
  for(const [id,items] of Object.entries(addedAlbums)){
    const ch=byId(id);if(ch)append(ch,items);
  }
  for(const {id,before,photos,...fields} of chapters){
    if(byId(id))continue;
    const cover=photos.find(p=>!p.clip)||photos[0];
    const ch={id,...fields,image:cover.src,imageFull:cover.src,imageAlt:cover.alt,caption:cover.caption,cropReady:true,storyIds:[]};
    append(ch,photos);
    const at=c.chapters.findIndex(p=>p.id===before);
    c.chapters.splice(at<0?c.chapters.length:at,0,ch);
  }
})();
