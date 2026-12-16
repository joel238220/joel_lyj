/* More carefully selected memories; no complete archive or original video is published. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;
  if(!c||!Array.isArray(c.chapters))return;
  const albums={
  "photobooth-2025": [
    {
      "src": "assets/photos/timeline/extended/photobooth-2025-08-0015.webp",
      "caption": "Everyone in one frame",
      "alt": "A group posing together in the photo booth"
    },
    {
      "src": "assets/photos/timeline/extended/photobooth-2025-08-0019.webp",
      "caption": "A little more silliness",
      "alt": "Friends posing with playful accessories"
    },
    {
      "src": "assets/photos/timeline/extended/photobooth-2025-08-0025.webp",
      "caption": "Different hats, same people",
      "alt": "A group posing with hats and glasses"
    },
    {
      "src": "assets/photos/timeline/extended/photobooth-2025-08-0031.webp",
      "caption": "One more pose",
      "alt": "Friends posing in a photo booth"
    },
    {
      "src": "assets/photos/timeline/extended/photobooth-2025-08-0022.webp",
      "caption": "The printed strips",
      "alt": "A set of photo booth strips"
    }
  ],
  "concert-june-2025": [
    {
      "src": "assets/photos/timeline/extended/concert-june-2025-10-0002.webp",
      "clip": "assets/photos/timeline/extended/concert-june-2025-10-0002.mp4",
      "caption": "The stage in blue",
      "alt": "A short silent clip of the stage in blue light"
    },
    {
      "src": "assets/photos/timeline/extended/concert-june-2025-10-0004.webp",
      "clip": "assets/photos/timeline/extended/concert-june-2025-10-0004.mp4",
      "caption": "Pink lights",
      "alt": "A short silent clip of a pink-lit concert stage"
    },
    {
      "src": "assets/photos/timeline/extended/concert-june-2025-10-0005.webp",
      "clip": "assets/photos/timeline/extended/concert-june-2025-10-0005.mp4",
      "caption": "A sea of white light",
      "alt": "A short silent clip of the concert lights"
    },
    {
      "src": "assets/photos/timeline/extended/concert-june-2025-10-0006.webp",
      "clip": "assets/photos/timeline/extended/concert-june-2025-10-0006.mp4",
      "caption": "Green everywhere",
      "alt": "A short silent clip of the green concert lighting"
    },
    {
      "src": "assets/photos/timeline/extended/concert-june-2025-10-0008.webp",
      "clip": "assets/photos/timeline/extended/concert-june-2025-10-0008.mp4",
      "caption": "One last view of the lights",
      "alt": "A short silent clip of the stage in red and pink light"
    }
  ],
  "chingay-2026": [
    {
      "src": "assets/photos/timeline/extended/chingay-2026-34-0001.webp",
      "caption": "Red costumes on stage",
      "alt": "Performers in red costumes on stage"
    },
    {
      "src": "assets/photos/timeline/extended/chingay-2026-34-0005.webp",
      "caption": "A photograph together",
      "alt": "A group posing at the Chingay event"
    },
    {
      "src": "assets/photos/timeline/extended/chingay-2026-34-0006.webp",
      "caption": "Something to eat",
      "alt": "A plate of food from the event album"
    },
    {
      "src": "assets/photos/timeline/extended/chingay-2026-34-0009.webp",
      "caption": "Under colourful lights",
      "alt": "Performers in illuminated costumes at the event"
    },
    {
      "src": "assets/photos/timeline/extended/chingay-2026-34-0010.webp",
      "clip": "assets/photos/timeline/extended/chingay-2026-34-0010.mp4",
      "caption": "A little moment in costume",
      "alt": "A short silent clip of performers in costumes at the event"
    }
  ],
  "school-june-2026": [
    {
      "src": "assets/photos/timeline/extended/school-june-2026-21-0014.webp",
      "caption": "Around the table",
      "alt": "Students working together at a table"
    },
    {
      "src": "assets/photos/timeline/extended/school-june-2026-21-0018.webp",
      "caption": "Getting together",
      "alt": "Participants gathered around tables"
    },
    {
      "src": "assets/photos/timeline/extended/school-june-2026-21-0030.webp",
      "caption": "Watching a demonstration",
      "alt": "Participants observing a demonstration"
    },
    {
      "src": "assets/photos/timeline/extended/school-june-2026-21-0044.webp",
      "caption": "In the computer lab",
      "alt": "Students at workstations in a computer lab"
    },
    {
      "src": "assets/photos/timeline/extended/school-june-2026-21-0047.webp",
      "clip": "assets/photos/timeline/extended/school-june-2026-21-0047.mp4",
      "caption": "A glimpse of the lab",
      "alt": "A short silent clip of the activity"
    }
  ],
  "amsterdam-2026": [
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-29-0016.webp",
      "caption": "A little boat ride",
      "alt": "Passengers on a boat beneath a bright sky"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-29-0029.webp",
      "caption": "A canal in the sun",
      "alt": "Buildings and moored boats along an Amsterdam canal"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-29-0031.webp",
      "caption": "The station facade",
      "alt": "Historic red-brick railway station facade"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-29-0042.webp",
      "caption": "Beside the water",
      "alt": "An open stretch of water beneath a blue sky"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-30-0027.webp",
      "caption": "The windmill at the water",
      "alt": "A windmill silhouetted beside the water"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-30-0043.webp",
      "caption": "Across the green fields",
      "alt": "Windmills in an open green landscape"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-30-0045.webp",
      "caption": "Inside the old building",
      "alt": "A room with a checkered floor and timber beams"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-30-0049.webp",
      "caption": "Back by the city",
      "alt": "Historic buildings and boats beside the water"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-30-0016.webp",
      "clip": "assets/photos/timeline/extended/amsterdam-2026-30-0016.mp4",
      "caption": "Along the windmill path",
      "alt": "A short silent clip of windmills along a path"
    },
    {
      "src": "assets/photos/timeline/extended/amsterdam-2026-29-0007.webp",
      "clip": "assets/photos/timeline/extended/amsterdam-2026-29-0007.mp4",
      "caption": "On the water",
      "alt": "A short silent clip from a boat"
    }
  ],
  "october-detour-2026": [
    {
      "src": "assets/photos/timeline/extended/october-detour-2026-36-0030.webp",
      "caption": "The rooftops",
      "alt": "A panorama of old red-roofed buildings"
    },
    {
      "src": "assets/photos/timeline/extended/october-detour-2026-36-0035.webp",
      "caption": "An old motorcycle",
      "alt": "A vintage motorcycle on display"
    },
    {
      "src": "assets/photos/timeline/extended/october-detour-2026-36-0056.webp",
      "caption": "An early motor car",
      "alt": "A historic car displayed in the museum"
    },
    {
      "src": "assets/photos/timeline/extended/october-detour-2026-36-0058.webp",
      "caption": "A black vintage car",
      "alt": "Historic cars in a large museum gallery"
    },
    {
      "src": "assets/photos/timeline/extended/october-detour-2026-36-0072.webp",
      "caption": "An old printing press",
      "alt": "An antique printing press in the museum"
    },
    {
      "src": "assets/photos/timeline/extended/october-detour-2026-36-0115.webp",
      "caption": "The city at night",
      "alt": "Historic riverfront buildings lit up after dark"
    },
    {
      "src": "assets/photos/timeline/extended/october-detour-2026-36-0067.webp",
      "clip": "assets/photos/timeline/extended/october-detour-2026-36-0067.mp4",
      "caption": "A museum in motion",
      "alt": "A short silent clip of the transport exhibits"
    }
  ],
  "november-detour-2026": [
    {
      "src": "assets/photos/timeline/extended/november-detour-2026-31-0082.webp",
      "caption": "A view of the altar",
      "alt": "Decorated arches and the altar inside a cathedral"
    },
    {
      "src": "assets/photos/timeline/extended/november-detour-2026-31-0085.webp",
      "caption": "All the way up",
      "alt": "The ornate dome seen from below"
    },
    {
      "src": "assets/photos/timeline/extended/november-detour-2026-31-0088.webp",
      "caption": "Across the city square",
      "alt": "A formal garden and city buildings from above"
    },
    {
      "src": "assets/photos/timeline/extended/november-detour-2026-31-0100.webp",
      "clip": "assets/photos/timeline/extended/november-detour-2026-31-0100.mp4",
      "caption": "Over the city square",
      "alt": "A short silent clip from a high viewpoint over the formal garden"
    }
  ],
  "december-detour-2026": [
    {
      "src": "assets/photos/timeline/extended/december-detour-2026-32-0012.webp",
      "caption": "Above the valley",
      "alt": "A photograph on a viewing platform over the valley"
    },
    {
      "src": "assets/photos/timeline/extended/december-detour-2026-32-0045.webp",
      "caption": "Christmas lights by the water",
      "alt": "Festive lights reflected on the water"
    },
    {
      "src": "assets/photos/timeline/extended/december-detour-2026-32-0038.webp",
      "caption": "A little illuminated boat",
      "alt": "A decorated boat lit up after dark"
    },
    {
      "src": "assets/photos/timeline/extended/december-detour-2026-32-0053.webp",
      "clip": "assets/photos/timeline/extended/december-detour-2026-32-0053.mp4",
      "caption": "The lights in motion",
      "alt": "A short silent clip of night lights on the river"
    }
  ],
  "korea-2025": [
    {
      "src": "assets/photos/timeline/extended/korea-2025-06-0028.webp",
      "caption": "The evening coast",
      "alt": "The coast in the evening with a pastel sky"
    },
    {
      "src": "assets/photos/timeline/extended/korea-2025-06-0106.webp",
      "caption": "A staircase in the green",
      "alt": "A staircase with red handrails among green plants"
    },
    {
      "src": "assets/photos/timeline/extended/korea-2025-07-0013.webp",
      "caption": "A walk beneath the trees",
      "alt": "Blossoming trees in a park"
    }
  ],
  "polytechnic-forum": [
    {
      "src": "assets/photos/timeline/extended/polytechnic-forum-12-0002.webp",
      "caption": "A moment on the big screen",
      "alt": "Forum participants shown on a large event screen"
    },
    {
      "src": "assets/photos/timeline/extended/polytechnic-forum-12-0009.webp",
      "clip": "assets/photos/timeline/extended/polytechnic-forum-12-0009.mp4",
      "caption": "A moment from the forum stage",
      "alt": "A short silent clip of participants on the stage"
    }
  ],
  "jjlin": [
    {
      "src": "assets/photos/timeline/extended/jjlin-41-0042.webp",
      "clip": "assets/photos/timeline/extended/jjlin-41-0042.mp4",
      "caption": "Red lights across the arena",
      "alt": "A short silent clip of the concert stage"
    },
    {
      "src": "assets/photos/timeline/extended/jjlin-41-0044.webp",
      "clip": "assets/photos/timeline/extended/jjlin-41-0044.mp4",
      "caption": "Lights and atmosphere",
      "alt": "A short silent clip from the arena"
    }
  ]
};
  const chapter=id=>c.chapters.find(ch=>ch.id===id);
  function addChapter(id,before,label,title,date,body){
    if(chapter(id))return;
    const items=albums[id]||[];
    const cover=items.find(p=>!p.clip)||items[0];
    if(!cover)return;
    const at=c.chapters.findIndex(ch=>ch.id===before);
    c.chapters.splice(at<0?c.chapters.length:at,0,{
      id,label,title,date,body,image:cover.src,imageFull:cover.src,imageAlt:cover.alt,caption:cover.caption,cropReady:true,storyIds:[]
    });
  }
  addChapter('photobooth-2025','family-portrait','Photo booth with friends','four frames, a few more this time','19–20 April 2025','A little collection of group photographs and photo booth strips from April 2025.');
  addChapter('concert-june-2025','polytechnic-forum','Another concert night','a sky full of stage lights','27 June 2025','A few short clips from the June concert, with all the colours and lights.');
  addChapter('chingay-2026','ob-hk','Chingay moments','a little colour after dark','2026','A few group photos, costumes and moments from the Chingay album.');
  addChapter('school-june-2026','germany','School, in June','another little day of making things','9 June 2026','Photographs and a clip of the lab and group activities from 9 June.');
  addChapter('amsterdam-2026','munich-oktoberfest-2026','Amsterdam & the windmills','a day by the canals','27 September 2026','Canals, station architecture, boats and windmills from a day out in the Netherlands.');
  for(const [id,items] of Object.entries(albums)){
    const ch=chapter(id);
    if(!ch)continue;
    const old=ch.album||[];
    const seen=new Set(old.map(p=>p.src));
    for(const p of items){
      if(!p?.src||seen.has(p.src)||(!p.clip&&(p.src===ch.image||p.src===ch.imageFull)))continue;
      old.push(p);seen.add(p.src);
    }
    ch.album=old;
  }
})();
