/* Carefully chosen, web-sized timeline albums. Originals and unselected media are not included. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;
  if(!c||!Array.isArray(c.chapters)||!Array.isArray(c.stories))return;
  const albums={
  "nyp": [
    {
      "src": "assets/photos/timeline/albums/nyp-02-0002.webp",
      "caption": "A class photograph",
      "alt": "Classmates gathered together in a classroom"
    },
    {
      "src": "assets/photos/timeline/albums/nyp-02-0003.webp",
      "caption": "The little dog project",
      "alt": "A group with the dog-shaped display"
    },
    {
      "src": "assets/photos/timeline/albums/nyp-02-0006.webp",
      "caption": "On stage",
      "alt": "Three people beside a presentation poster"
    }
  ],
  "yep": [
    {
      "src": "assets/photos/timeline/albums/yep-04-0004.webp",
      "caption": "Out in the green",
      "alt": "Participants looking across a green field"
    },
    {
      "src": "assets/photos/timeline/albums/yep-04-0043.webp",
      "caption": "Getting to work",
      "alt": "A participant working on a wall"
    },
    {
      "src": "assets/photos/timeline/albums/yep-04-0091.webp",
      "caption": "Inside the classroom",
      "alt": "Participants working in a classroom"
    },
    {
      "src": "assets/photos/timeline/albums/yep-05-0052.webp",
      "caption": "Along the trail",
      "alt": "A trail beside green hills"
    },
    {
      "src": "assets/photos/timeline/albums/yep-05-0124.webp",
      "caption": "Clouds over the hills",
      "alt": "Trees and a road disappearing into mist"
    },
    {
      "src": "assets/photos/timeline/albums/yep-05-0304.webp",
      "caption": "Working together",
      "alt": "Participants working on an activity around a table"
    }
  ],
  "jjlin": [
    {
      "src": "assets/photos/timeline/albums/jjlin-41-0039.webp",
      "caption": "The arena after dark",
      "alt": "Concert stage and lights seen from the stands"
    },
    {
      "src": "assets/photos/timeline/albums/jjlin-41-0046.webp",
      "caption": "A few seconds of the concert lights",
      "alt": "A short silent clip of the brightly lit stage",
      "clip": "assets/photos/timeline/albums/jjlin-41-0046.mp4"
    },
    {
      "src": "assets/photos/timeline/albums/jjlin-41-0043.webp",
      "caption": "The purple stage lights",
      "alt": "A short silent clip from the concert",
      "clip": "assets/photos/timeline/albums/jjlin-41-0043.mp4"
    }
  ],
  "korea-2025": [
    {
      "src": "assets/photos/timeline/albums/korea-2025-06-0023.webp",
      "caption": "Something warm to eat",
      "alt": "A bowl of noodles and side dishes"
    },
    {
      "src": "assets/photos/timeline/albums/korea-2025-06-0090.webp",
      "caption": "A little encounter",
      "alt": "A donkey on a grassy hillside"
    },
    {
      "src": "assets/photos/timeline/albums/korea-2025-06-0095.webp",
      "caption": "Wide open views",
      "alt": "Grassy coast and open sea"
    },
    {
      "src": "assets/photos/timeline/albums/korea-2025-07-0002.webp",
      "caption": "Around the table",
      "alt": "Assorted dishes on a table"
    },
    {
      "src": "assets/photos/timeline/albums/korea-2025-07-0006.webp",
      "caption": "From above",
      "alt": "A city skyline seen from a high viewpoint"
    },
    {
      "src": "assets/photos/timeline/albums/korea-2025-07-0024.webp",
      "caption": "All the little houses",
      "alt": "Colourful hillside buildings"
    }
  ],
  "polytechnic-forum": [
    {
      "src": "assets/photos/timeline/albums/polytechnic-forum-12-0001.webp",
      "caption": "On the big screen",
      "alt": "A large event screen and flowers"
    },
    {
      "src": "assets/photos/timeline/albums/polytechnic-forum-12-0010.webp",
      "caption": "A photograph together",
      "alt": "Four forum participants posing for a photograph"
    },
    {
      "src": "assets/photos/timeline/albums/polytechnic-forum-12-0021.webp",
      "caption": "The evening gathering",
      "alt": "Two participants sitting in a large event hall"
    }
  ],
  "khao-yai-2025": [
    {
      "src": "assets/photos/timeline/albums/khao-yai-2025-40-0053.webp",
      "caption": "At Pete Maze",
      "alt": "Large white letters on a grassy hillside"
    },
    {
      "src": "assets/photos/timeline/albums/khao-yai-2025-40-0057.webp",
      "caption": "At the waterfall",
      "alt": "Waterfall seen from a path with railing"
    },
    {
      "src": "assets/photos/timeline/albums/khao-yai-2025-40-0065.webp",
      "caption": "Green hills",
      "alt": "Cloudy sky over a green landscape"
    }
  ],
  "engineering-show-2026": [
    {
      "src": "assets/photos/timeline/albums/engineering-show-2026-16-0003.webp",
      "caption": "The programme opens",
      "alt": "A speaker at a lectern beneath a projection"
    },
    {
      "src": "assets/photos/timeline/albums/engineering-show-2026-16-0006.webp",
      "caption": "From the auditorium",
      "alt": "Audience members seated in an auditorium"
    },
    {
      "src": "assets/photos/timeline/albums/engineering-show-2026-16-0029.webp",
      "caption": "At the lectern",
      "alt": "Presenters at a Temasek Polytechnic lectern"
    },
    {
      "src": "assets/photos/timeline/albums/engineering-show-2026-13-0001.webp",
      "caption": "Award presentations",
      "alt": "An award presentation on stage"
    },
    {
      "src": "assets/photos/timeline/albums/engineering-show-2026-16-0034.webp",
      "caption": "A group on stage",
      "alt": "Participants gathered under the event signage"
    }
  ],
  "ob-hk": [
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0287.webp",
      "caption": "Where the hills meet the water",
      "alt": "Green hills surrounding a bay"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0367.webp",
      "caption": "Getting the kayaks ready",
      "alt": "Kayaks on the shore with expedition participants"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0384.webp",
      "caption": "A quiet pink evening",
      "alt": "A silhouette on a beach beneath a pink sky"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0462.webp",
      "caption": "Cooking together",
      "alt": "Expedition members preparing food around a red mat"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0488.webp",
      "caption": "The shore at night",
      "alt": "A pier and dark water beneath the night sky"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0567.webp",
      "caption": "Under the shelter",
      "alt": "A communal covered dining area"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0576.webp",
      "caption": "Another view from the trail",
      "alt": "A distant group on a mountain trail"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0003.webp",
      "clip": "assets/photos/timeline/albums/ob-hk-18-0003.mp4",
      "caption": "Out on the water",
      "alt": "A short silent clip of kayaks on the water"
    },
    {
      "src": "assets/photos/timeline/albums/ob-hk-18-0029.webp",
      "clip": "assets/photos/timeline/albums/ob-hk-18-0029.mp4",
      "caption": "Around the fire",
      "alt": "A short silent clip of a campfire"
    }
  ],
  "last-band": [
    {
      "src": "assets/photos/timeline/albums/last-band-33-0007.webp",
      "caption": "From the stands",
      "alt": "Marching bands spread across the indoor arena"
    },
    {
      "src": "assets/photos/timeline/albums/last-band-33-0010.webp",
      "caption": "The formation",
      "alt": "Performers in lines on the arena floor"
    },
    {
      "src": "assets/photos/timeline/albums/last-band-33-0017.webp",
      "clip": "assets/photos/timeline/albums/last-band-33-0017.mp4",
      "caption": "A moment of the performance",
      "alt": "A short silent clip of the marching band performance"
    }
  ],
  "robotics-2026": [
    {
      "src": "assets/photos/timeline/albums/robotics-2026-20-0003.webp",
      "caption": "Around the competition table",
      "alt": "Participants gathered around a robotics activity table"
    },
    {
      "src": "assets/photos/timeline/albums/robotics-2026-20-0012.webp",
      "caption": "In the lab",
      "alt": "A room with workstations and participants"
    },
    {
      "src": "assets/photos/timeline/albums/robotics-2026-20-0013.webp",
      "caption": "The humanoid robot",
      "alt": "A humanoid robot with participants in the lab"
    },
    {
      "src": "assets/photos/timeline/albums/robotics-2026-20-0029.webp",
      "caption": "Watching the demonstration",
      "alt": "A group watching a demonstration"
    },
    {
      "src": "assets/photos/timeline/albums/robotics-2026-20-0036.webp",
      "clip": "assets/photos/timeline/albums/robotics-2026-20-0036.mp4",
      "caption": "A little robot demonstration",
      "alt": "A short silent clip of a humanoid robot"
    }
  ],
  "germany": [
    {
      "src": "assets/photos/timeline/albums/germany-22-0025.webp",
      "caption": "First little bites",
      "alt": "A snack with fries and sauce"
    },
    {
      "src": "assets/photos/timeline/albums/germany-23-0051.webp",
      "caption": "Looking up inside",
      "alt": "Vaulted arches inside a church"
    },
    {
      "src": "assets/photos/timeline/albums/germany-23-0061.webp",
      "caption": "Along the river",
      "alt": "A riverside cityscape with distant towers"
    },
    {
      "src": "assets/photos/timeline/albums/germany-25-0030.webp",
      "caption": "Half-timbered buildings",
      "alt": "Traditional half-timbered buildings"
    },
    {
      "src": "assets/photos/timeline/albums/germany-25-0060.webp",
      "caption": "A windmill along the way",
      "alt": "A windmill surrounded by green fields"
    },
    {
      "src": "assets/photos/timeline/albums/germany-26-0034.webp",
      "caption": "The last light",
      "alt": "Sunset over a wide landscape"
    },
    {
      "src": "assets/photos/timeline/albums/germany-27-0004.webp",
      "caption": "Beside the water",
      "alt": "Buildings along a riverbank"
    },
    {
      "src": "assets/photos/timeline/albums/germany-27-0054.webp",
      "clip": "assets/photos/timeline/albums/germany-27-0054.mp4",
      "caption": "A river from above",
      "alt": "A short silent clip of the river from a viewpoint"
    }
  ],
  "cologne-2026": [
    {
      "src": "assets/photos/timeline/albums/cologne-2026-28-0009.webp",
      "caption": "Across the railway bridge",
      "alt": "A railway bridge crossing the river"
    },
    {
      "src": "assets/photos/timeline/albums/cologne-2026-28-0013.webp",
      "caption": "A little view of the Rhine",
      "alt": "The Rhine seen under a cloudy blue sky"
    },
    {
      "src": "assets/photos/timeline/albums/cologne-2026-28-0015.webp",
      "caption": "Ice cream break",
      "alt": "Ice cream cones on a cobbled street"
    },
    {
      "src": "assets/photos/timeline/albums/cologne-2026-28-0027.webp",
      "caption": "The cathedral from the square",
      "alt": "Cologne Cathedral and its square"
    },
    {
      "src": "assets/photos/timeline/albums/cologne-2026-28-0017.webp",
      "clip": "assets/photos/timeline/albums/cologne-2026-28-0017.mp4",
      "caption": "The bridge in motion",
      "alt": "A short silent clip of the railway bridge"
    }
  ],
  "munich-oktoberfest-2026": [
    {
      "src": "assets/photos/timeline/albums/munich-oktoberfest-2026-39-0069.webp",
      "caption": "Around the fairground",
      "alt": "An ornate wagon at the fairground"
    },
    {
      "src": "assets/photos/timeline/albums/munich-oktoberfest-2026-39-0079.webp",
      "caption": "Munich in the evening",
      "alt": "Historic buildings lit by the evening sun"
    },
    {
      "src": "assets/photos/timeline/albums/munich-oktoberfest-2026-39-0093.webp",
      "caption": "Something to eat",
      "alt": "Food and drinks on a checkered tablecloth"
    },
    {
      "src": "assets/photos/timeline/albums/munich-oktoberfest-2026-39-0095.webp",
      "caption": "Inside the festival tent",
      "alt": "A large decorated festival tent full of visitors"
    },
    {
      "src": "assets/photos/timeline/albums/munich-oktoberfest-2026-39-0106.webp",
      "caption": "The lights after dark",
      "alt": "An illuminated Ferris wheel at night"
    },
    {
      "src": "assets/photos/timeline/albums/munich-oktoberfest-2026-39-0078.webp",
      "clip": "assets/photos/timeline/albums/munich-oktoberfest-2026-39-0078.mp4",
      "caption": "A little ride",
      "alt": "A short silent clip from a fairground ride"
    }
  ],
  "vienna-2026": [
    {
      "src": "assets/photos/timeline/albums/vienna-2026-38-0034.webp",
      "caption": "A little museum detail",
      "alt": "A large illustrated map displayed on a museum floor"
    },
    {
      "src": "assets/photos/timeline/albums/vienna-2026-38-0037.webp",
      "caption": "On the way",
      "alt": "An underground train at a station"
    },
    {
      "src": "assets/photos/timeline/albums/vienna-2026-38-0040.webp",
      "caption": "A table full of little things",
      "alt": "Food and drinks on a café table"
    },
    {
      "src": "assets/photos/timeline/albums/vienna-2026-38-0043.webp",
      "caption": "Past the carriages",
      "alt": "Horse-drawn carriages in a city street"
    }
  ],
  "october-detour-2026": [
    {
      "src": "assets/photos/timeline/albums/october-detour-2026-36-0040.webp",
      "caption": "Inside the exhibition",
      "alt": "Aircraft exhibits inside a large museum hall"
    },
    {
      "src": "assets/photos/timeline/albums/october-detour-2026-36-0055.webp",
      "caption": "The boats",
      "alt": "A boat on display inside the museum"
    },
    {
      "src": "assets/photos/timeline/albums/october-detour-2026-36-0025.webp",
      "caption": "A cathedral outside",
      "alt": "A tall cathedral facade under a cloudy sky"
    },
    {
      "src": "assets/photos/timeline/albums/october-detour-2026-36-0099.webp",
      "caption": "The river at dusk",
      "alt": "A sunset reflected on the water"
    },
    {
      "src": "assets/photos/timeline/albums/october-detour-2026-36-0085.webp",
      "caption": "One more detail",
      "alt": "A white sculpture inside an ornate room"
    }
  ],
  "november-detour-2026": [
    {
      "src": "assets/photos/timeline/albums/november-detour-2026-31-0108.webp",
      "caption": "Across the garden",
      "alt": "A domed cathedral across a formal garden"
    },
    {
      "src": "assets/photos/timeline/albums/november-detour-2026-31-0071.webp",
      "caption": "Looking up",
      "alt": "The decorated interior of a domed cathedral"
    },
    {
      "src": "assets/photos/timeline/albums/november-detour-2026-31-0094.webp",
      "caption": "Above the city",
      "alt": "A city view from a cathedral tower"
    },
    {
      "src": "assets/photos/timeline/albums/november-detour-2026-31-0101.webp",
      "caption": "Clouds over the rooftops",
      "alt": "Clouds over a city skyline"
    },
    {
      "src": "assets/photos/timeline/albums/november-detour-2026-31-0099.webp",
      "clip": "assets/photos/timeline/albums/november-detour-2026-31-0099.mp4",
      "caption": "A little city view",
      "alt": "A short silent clip from a cathedral tower"
    }
  ],
  "december-detour-2026": [
    {
      "src": "assets/photos/timeline/albums/december-detour-2026-32-0015.webp",
      "caption": "A square full of character",
      "alt": "A square lined with half-timbered houses"
    },
    {
      "src": "assets/photos/timeline/albums/december-detour-2026-32-0017.webp",
      "caption": "The view from above",
      "alt": "Clouds above a river valley"
    },
    {
      "src": "assets/photos/timeline/albums/december-detour-2026-32-0028.webp",
      "caption": "Lights on the water",
      "alt": "Lights from riverside buildings after dark"
    },
    {
      "src": "assets/photos/timeline/albums/december-detour-2026-32-0056.webp",
      "caption": "Between the old houses",
      "alt": "A narrow street lined with traditional buildings"
    },
    {
      "src": "assets/photos/timeline/albums/december-detour-2026-32-0059.webp",
      "caption": "Hills in the distance",
      "alt": "A view across hills and the river valley"
    },
    {
      "src": "assets/photos/timeline/albums/december-detour-2026-32-0077.webp",
      "clip": "assets/photos/timeline/albums/december-detour-2026-32-0077.mp4",
      "caption": "Across the viewing platform",
      "alt": "A short silent clip taken on a viewing platform"
    }
  ]
};
  const publicPhoto = (src,caption,alt=caption) => ({src,caption,alt});
  const selected = (filename,caption,alt=caption) => publicPhoto('assets/photos/timeline/selected/'+filename+'.webp',caption,alt);
  const relatedStory = id => c.stories.find(s => s.id === id);
  const storyPhotos = id => {
    const s = relatedStory(id);
    return s ? [...(s.image ? [publicPhoto(s.image,s.title)] : []), ...(s.photos || [])] : [];
  };
  const existing = {
    'christmas-2018': storyPhotos('archive-bowling'),
    'europe-2022': [...storyPhotos('archive-venice'),...storyPhotos('archive-alpine')],
    'nyp': [...storyPhotos('archive-nyp-dog'),...storyPhotos('archive-nyp-welcome'),...storyPhotos('photobooth-october-2023')],
    'yep': [...storyPhotos('yep-2024'),...storyPhotos('yep-in-the-mist'),...storyPhotos('yep-a-little-green')],
    'korea-2025': [...storyPhotos('archive-jeju'),selected('korea-blossoms','A little spring rain','Blossoms over a rainy road')],
    'family-portrait': storyPhotos('archive-portrait'),
    'khao-yai-2025': storyPhotos('archive-khao-yai'),
    'ob-hk': [selected('ob-hk-misty-hills','A little higher into the mist'),selected('ob-hk-camp-meal','Dinner, outdoors')],
    'last-band': [selected('last-band-arena','One more time, from the stands')],
    'germany': [selected('frankfurt-arrival','A new chapter begins','Frankfurt Airport terminal and aircraft at dusk')]
  };
  const byChapter = id => c.chapters.find(ch => ch.id === id);
  function newChapter(id,anchor,label,title,date,body) {
    if (byChapter(id)) return;
    const cover = albums[id]?.find(p => !p.clip);
    if (!cover) return;
    const ch={id,label,title,date,body,image:cover.src,imageFull:cover.src,imageAlt:cover.alt,caption:cover.caption,cropReady:true,storyIds:[]};
    const at=c.chapters.findIndex(x=>x.id===anchor);
    c.chapters.splice(at<0?c.chapters.length:at,0,ch);
  }
  newChapter('engineering-show-2026','ob-hk','Engineering Tech Show','a day in the auditorium','4 February 2026','Photographs from the Engineering Tech Show opening and award presentations.');
  newChapter('robotics-2026','germany','Stem-X','Stem-X: hosting secondary school students','8–9 June 2026','On 8 and 9 June, I hosted secondary school students for Stem-X, with robotics demonstrations, lab activities and group work.');
  newChapter('october-detour-2026','global-studies','National Technical Museum, Prague','old machines at the National Technical Museum','10 October 2026','A visit to the National Technical Museum in Prague, from aircraft to historic cars and boats, with a few photographs of the city from that day.');
  newChapter('november-detour-2026','global-studies','Berlin','above the rooftops of Berlin','4 November 2026','A day in Berlin, with Berlin Cathedral, its decorated interior and a view over the city.');
  newChapter('december-detour-2026','global-studies','Bernkastel-Kues','lights on the water in Bernkastel-Kues','5 December 2026','A December day in Bernkastel-Kues, from the old streets and the viewpoint above the Moselle valley to the lights along the river after dark.');
  Object.assign(byChapter('december-detour-2026'),{image:'assets/photos/joel-mountain-view.webp',imageFull:'assets/photos/joel-mountain-view.webp',imageAlt:'Joel on a viewing platform above Bernkastel-Kues',caption:'Bernkastel-Kues · 5 December 2026'});

  for (const [id,items] of Object.entries({...existing,...albums})) {
    const ch=byChapter(id);
    if (!ch) continue;
    const photos = [...(existing[id] || []), ...(albums[id] || [])];
    const seen=new Set([ch.image,ch.imageFull].filter(Boolean));
    ch.album=photos.filter(p=>{
      if(!p?.src||seen.has(p.src))return false;
      seen.add(p.src);return true;
    });
  }
})();
