/* Use the photos already provided by Joel and keep captions honest. */
(() => {
  'use strict';
  const c=window.SITE_CONTENT;if(!c)return;
  const base='assets/photos/';
  const editorial=new Set(['backstage-awards.webp','jj-lin-concert.webp','joel-coffee.webp','joel-hike.webp','joel-main.webp','joel-mirror.webp','joel-piano.webp','marching-last.webp','night-with-friends.webp','nyp-class.webp','obhk-still.webp']);
  c.profile.portrait=base+'editorial/joel-main.webp';
  c.profile.bio="I guess I'm pretty quiet and reserved, just going with the flow, taking any random opportunity I can to get myself out there. Living life one coffee at a time. I love drinking coffee, listening to music, and reading my book on a ride that leads to nowhere.\n\nI like living like I'm only here for a good time, not a long time, so I seize any chance I can to experience everything while I'm here. I don't like staying in one spot all the time. Always moving unless I'm sleeping. I'd rather live life seeing the world than staying in one spot.\n\nOh, I play the piano, not that good though, so don't ask me to play something for ya. I'm just trynna find the next thing to do.";
  const byId=id=>c.chapters.find(ch=>ch.id===id);
  function photo(id,src,caption){const ch=byId(id);if(ch){ch.imageFull=base+src;ch.image=base+(editorial.has(src)?'editorial/':'')+src;ch.caption=caption;}}
  photo('band-years','marching-last.webp','the final performance in 2026, looking back');
  photo('nyp','nyp-class.webp','one last class picture');
  photo('jjlin','jj-lin-concert.webp','a concert with Mum');
  photo('backstage','backstage-awards.webp','a moment behind the curtain');
  photo('ob-hk','obhk-still.webp','a frame from the Hong Kong film');
  if(byId('ob-hk'))byId('ob-hk').imageFull=base+'obhk-hike-frame.webp';
  photo('last-band','marching-last.webp','one last performance');
  if(byId('nyp'))byId('nyp').date='2023 to 2024';
  photo('germany','joel-mountain-view.webp','a little adventure during this chapter');
  photo('now','joel-dreamy.webp','still going somewhere');
  photo('yep','joel-bloom-walk.webp','a portrait for this chapter, not a trip photo');
  const german=c.places.find(p=>p.id==='germany');
  if(german){german.photos=[{src:base+'joel-mountain-view.webp',alt:'Joel at a mountain viewpoint',caption:'another little detour'},{src:base+'joel-hike.webp',alt:'Joel in the mountains',caption:'a good reason to go outdoors'},{src:base+'joel-little-adventure.webp',alt:'Joel on a sunny walk',caption:'a little walk'},{src:base+'joel-dreamy.webp',alt:'Joel in a mirror',caption:'a moment from this chapter'}];}
  // Keep the other memories where their original location is known, without guessing.
  for(const item of [c.profile,...c.chapters,...c.stories,...c.books,...c.places]){
    for(const k of ['body','bio','summary','note','caption','date','dates','title'])if(typeof item[k]==='string')item[k]=item[k].replace(/\s+[\u2013\u2014]\s+/g, k==='date'||k==='dates'?' to ':'. ');
  }
})();
