/* V7: selected archival memories. Only web-sized, metadata-free crops are published. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;
  if(!c||!Array.isArray(c.chapters)||!Array.isArray(c.stories)||c.chapters.some(x=>x.id==='birthday-five'))return;
  const early=[
  {
    "id": "birthday-five",
    "label": "Five years old",
    "title": "a very colourful birthday",
    "date": "2011",
    "body": "A photo from my fifth birthday. A ball pit full of colour.",
    "image": "assets/photos/timeline/fifth-birthday.webp",
    "caption": "five, in the ball pit",
    "storyIds": [],
    "cropReady": true
  },
  {
    "id": "little-sofa",
    "label": "A little me",
    "title": "the orange sofa",
    "date": "2012",
    "body": "A little photo from the 2012 family album. Two peace signs and a bright orange sofa.",
    "image": "assets/photos/timeline/orange-sofa.webp",
    "caption": "a little pose",
    "storyIds": [],
    "cropReady": true
  },
  {
    "id": "family-2018",
    "label": "Family, 2018",
    "title": "a little family photo",
    "date": "February 2018",
    "body": "A group photograph from the family album in February 2018.",
    "image": "assets/photos/timeline/family-2018.webp",
    "caption": "a family moment",
    "storyIds": [],
    "cropReady": true
  },
  {
    "id": "christmas-2018",
    "label": "Christmas with the family",
    "title": "dinner and a game of bowling",
    "date": "December 2018",
    "body": "A few photos from our 2018 family Christmas album. Dinner and a game of bowling.",
    "image": "assets/photos/timeline/christmas-dinner.webp",
    "caption": "around the dinner table",
    "storyIds": [
      "archive-bowling"
    ],
    "cropReady": true
  }
];
  const europe={
  "id": "europe-2022",
  "label": "A winter in Europe",
  "title": "a little winter detour",
  "date": "December 2022",
  "body": "From the family trip to Europe in December 2022. Venice at dusk, snowy mountains and a photograph at Jungfraujoch.",
  "image": "assets/photos/timeline/swiss-winter.webp",
  "caption": "at the Top of Europe",
  "storyIds": [
    "archive-venice",
    "archive-alpine"
  ],
  "cropReady": true
};
  const trips=[
  {
    "id": "korea-2025",
    "label": "Seoul & Jeju",
    "title": "a little time by the sea",
    "date": "March 2025",
    "body": "A photograph from the Seoul and Jeju family album. This one was taken by the coast.",
    "image": "assets/photos/timeline/korea-coast-family.webp",
    "caption": "by the coast",
    "storyIds": [
      "archive-jeju"
    ],
    "cropReady": true
  },
  {
    "id": "family-portrait",
    "label": "A family portrait",
    "title": "all in one frame",
    "date": "May 2025",
    "body": "A formal family photograph from the 2025 album.",
    "image": "assets/photos/timeline/family-portrait-2025.webp",
    "caption": "a photo together",
    "storyIds": [
      "archive-portrait"
    ],
    "cropReady": true
  },
  {
    "id": "japan-2025",
    "label": "Osaka & Kobe",
    "title": "somewhere after dark",
    "date": "June 2025",
    "body": "A few photographs from Osaka and Kobe. The bright signs in Osaka at night and the harbour in Kobe.",
    "image": "assets/photos/timeline/osaka-night.webp",
    "caption": "Osaka after dark",
    "storyIds": [
      "archive-kobe"
    ],
    "cropReady": true
  },
  {
    "id": "khao-yai-2025",
    "label": "Khao Yai & Bangkok",
    "title": "a little closer to nature",
    "date": "October 2025",
    "body": "From the Khao Yai and Bangkok album. A waterfall and a few green views from the trip.",
    "image": "assets/photos/timeline/khao-yai-waterfall.webp",
    "caption": "somewhere near a waterfall",
    "storyIds": [
      "archive-khao-yai"
    ],
    "cropReady": true
  }
];
  const memories=[
  {
    "id": "archive-bowling",
    "title": "a game of bowling",
    "label": "Christmas 2018",
    "body": "One of the bowling photographs from our 2018 Christmas album.",
    "image": "assets/photos/timeline/christmas-bowling.webp",
    "kind": "camera"
  },
  {
    "id": "archive-venice",
    "title": "Venice after sunset",
    "label": "Europe / December 2022",
    "body": "A little evening view over the canal, from the Europe album.",
    "image": "assets/photos/timeline/venice-evening.webp",
    "kind": "camera"
  },
  {
    "id": "archive-alpine",
    "title": "a very white winter",
    "label": "Europe / December 2022",
    "body": "Snowy mountains in the Swiss part of the trip.",
    "image": "assets/photos/timeline/alpine-view.webp",
    "kind": "plane"
  },
  {
    "id": "archive-nyp-dog",
    "title": "the little dog project",
    "label": "NYP / August 2023",
    "body": "A photo with the dog shaped display from my 2023 school album.",
    "image": "assets/photos/timeline/nyp-dog-project.webp",
    "kind": "dog"
  },
  {
    "id": "archive-nyp-welcome",
    "title": "welcome to NYP",
    "label": "NYP / October 2023",
    "body": "A photo from October 2023 with the Welcome NYP sign.",
    "image": "assets/photos/timeline/nyp-welcome.webp",
    "kind": "camera"
  },
  {
    "id": "archive-jeju",
    "title": "a little view of Jeju",
    "label": "Korea / March 2025",
    "body": "A coastal view from the Seoul and Jeju album.",
    "image": "assets/photos/timeline/jeju-coast.webp",
    "kind": "plane"
  },
  {
    "id": "archive-portrait",
    "title": "a little portrait",
    "label": "Family album / May 2025",
    "body": "A formal portrait from the 2025 family photographs.",
    "image": "assets/photos/timeline/portrait-2025.webp",
    "kind": "camera"
  },
  {
    "id": "archive-kobe",
    "title": "a little stop in Kobe",
    "label": "Japan / June 2025",
    "body": "The harbour and the BE KOBE sign.",
    "image": "assets/photos/timeline/kobe-harbour.webp",
    "kind": "plane"
  },
  {
    "id": "archive-khao-yai",
    "title": "all this green",
    "label": "Thailand / October 2025",
    "body": "The green hills and grounds from the Khao Yai album.",
    "image": "assets/photos/timeline/khao-yai-green.webp",
    "kind": "camera"
  }
];
  const before=(anchor,items)=>{
    const at=c.chapters.findIndex(x=>x.id===anchor);
    c.chapters.splice(at<0?c.chapters.length:at,0,...items);
  };
  before('band-years',early);
  before('nyp',[europe]);
  before('backstage',trips);
  const nyp=c.chapters.find(x=>x.id==='nyp');
  if(nyp)nyp.storyIds=['nyp-change','archive-nyp-dog','archive-nyp-welcome'];
  c.stories.push(...memories);
})();
