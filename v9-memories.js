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
    kind:'camera',photos:[
      photo('photobooth-13-oct-2023','13 October 2023','Four photo booth frames of friends wearing playful hats and glasses against a red backdrop',{layout:'strip',clip:'assets/media/photobooth-13-oct-2023.mp4'}),
      photo('photobooth-14-oct-2023','14 October 2023','Four photo booth frames of friends posing against a blue backdrop',{layout:'strip',clip:'assets/media/photobooth-14-oct-2023.mp4'})
    ]
  });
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
  // An old label was incorrect. Osaka is the confirmed Japan memory.
  const japan=byChapter('japan-2025');
  if(japan){
    japan.label='Osaka, Japan';
    japan.body='A photograph from Osaka in June 2025. The bright signs after dark.';
    japan.storyIds=japan.storyIds.filter(id=>id!=='archive-kobe');
  }
  c.stories=c.stories.filter(s=>s.id!=='archive-kobe');
  const jp=byStory('v8-japan-2025-flag-jp');
  if(jp){
    jp.label='June 2025, Osaka';
    jp.body=japan?.body||'A memory from Osaka.';
    delete jp.image; // No new Osaka image supplied; don't duplicate the main card.
  }
  // Drop unlinked automatic duplicates from the story collection. Keep genuine older stories.
  const linked=new Set(c.chapters.flatMap(ch=>ch.storyIds||[]));
  c.stories=c.stories.filter(s=>!s.id.startsWith('v8-')||linked.has(s.id));
})();
