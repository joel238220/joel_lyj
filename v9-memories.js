/* V9: separate photographs inside the illustrated memories. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;
  if(!c||!Array.isArray(c.chapters)||!Array.isArray(c.stories))return;
  const photo=(name,caption,alt,extra={})=>({src:'assets/photos/stories/'+name+'.webp',caption,alt,...extra});
  const byChapter=id=>c.chapters.find(ch=>ch.id===id);
  const byStory=id=>c.stories.find(s=>s.id===id);
  function addStory(chapterId,story){
    const ch=byChapter(chapterId);
    if(!ch)return;
    if(!byStory(story.id))c.stories.push(story);
    if(!ch.storyIds.includes(story.id))ch.storyIds.push(story.id);
  }
  addStory('nyp',{
    id:'photobooth-october-2023',title:'four frames at a time',label:'13 and 14 October 2023',
    body:'A couple of photo booth strips from October 2023. The little videos are here too.',
    kind:'camera',previewImage:'assets/photos/editorial/photobooth-blue-frame.webp',photos:[
      photo('photobooth-13-oct-2023','13 October 2023','Four photo booth frames of friends wearing playful hats and glasses against a red backdrop',{layout:'strip',clip:'assets/media/photobooth-13-oct-2023.mp4',poster:'assets/photos/editorial/photobooth-red-frame.webp'}),
      photo('photobooth-14-oct-2023','14 October 2023','Four photo booth frames of friends posing against a blue backdrop',{layout:'strip',clip:'assets/media/photobooth-14-oct-2023.mp4',poster:'assets/photos/editorial/photobooth-blue-frame.webp'})
    ]
  });
  const forumPhoto = 'assets/photos/timeline/albums/polytechnic-forum-12-0001.webp';
  const forumChapter = {
    id: 'polytechnic-forum', label: 'Polytechnic Forum', title: 'Polytechnic Forum 2025', date: '18 September 2025',
    body: 'A few moments from Polytechnic Forum 2025.',
    image: forumPhoto, imageAlt: 'Event screens and flowers at Polytechnic Forum 2025.',
    caption: 'On the big screen at Polytechnic Forum 2025', cropReady: true, storyIds: []
  };
  if (!byChapter(forumChapter.id)) {
    const next = c.chapters.findIndex(chapter => chapter.id === 'khao-yai-2025');
    c.chapters.splice(next < 0 ? c.chapters.length : next, 0, forumChapter);
  }
  addStory('polytechnic-forum', {
    id: 'forum-group-photo', title: 'Polytechnic Forum 2025', label: '18 September 2025', kind: 'camera',
    body: forumChapter.body, photos: [{src: forumPhoto, alt: forumChapter.imageAlt}]
  });
  const photoPreviews = {
    'changed-the-plot': 'assets/photos/obhk-hike-frame.webp',
    'piano-moment': 'assets/photos/piano-video-still.webp'
  };
  for (const [id, previewImage] of Object.entries(photoPreviews)) {
    const story = byStory(id);
    if (story) story.previewImage = previewImage;
  }
  const yep=byChapter('yep');
  if(yep){
    yep.date='15 to 27 September 2024';
    yep.body=yep.body.replace('when I was at NYP','with Temasek Polytechnic');
    yep.image='assets/photos/stories/yep-abucay-group.webp';
    yep.imageFull=yep.image;
    yep.caption='YEP 2024, Abucay, Bataan';
    yep.cropReady=true;
  }
  const main=byStory('yep-2024');
  if(main){
    main.label='YEP, Abucay, Bataan, Philippines';
    main.photos=[
      photo('yep-table-moment','a little moment around the table','Three expedition participants sitting at a table and looking at their phones'),
      photo('yep-market','somewhere in the market','An expedition participant standing among colourful market stalls')
    ];
  }
  addStory('yep',{
    id:'yep-in-the-mist',title:'a little walk in the mist',label:'Philippines, September 2024',kind:'backpack',
    body:'A few photographs from the walk during YEP. The mist, the steps and the people along the way.',
    photos:[
      photo('yep-stairs','up the steps','Expedition participants walking on steps beside a mossy stone wall'),
      photo('yep-mountain-group','a photo together in the mist','A group of expedition participants posing on a misty mountain road'),
      photo('yep-misty-view','a little break with a view','Two people sitting on a stone wall facing a misty valley')
    ]
  });
  addStory('yep',{
    id:'yep-a-little-green',title:'a little bit of green',label:'Philippines, September 2024',kind:'camera',
    body:'A view from the Philippines photo album.',
    photos:[photo('yep-green-view','a view worth keeping','Green fields, distant mountains and blue sky')]
  });
  // Joel confirmed the June 2025 Japan trip was his sister's and mother's trip, not his own.
  c.chapters=c.chapters.filter(ch=>ch.id!=='japan-2025');
  c.stories=c.stories.filter(s=>!['archive-kobe','v8-japan-2025-flag-jp'].includes(s.id));
  // Drop unlinked automatic duplicates from the story collection. Keep genuine older stories.
  const linked=new Set(c.chapters.flatMap(ch=>ch.storyIds||[]));
  c.stories=c.stories.filter(s=>!s.id.startsWith('v8-')||linked.has(s.id));
})();
