/* Joel's reverie, December 2026. Preserve Joel's own notes and leave unknowns unknown. */
(() => {
  'use strict';
  const c = window.SITE_CONTENT;
  if (!c) return;
  const source = 'https://covers.openlibrary.org/b/isbn/';
  const covers = {
    'red-white-drunk': ['9780385661546','nonfiction',{writing:3,focus:'new learnings',unputdownable:2,mood:'😐'}],
    'book-thief': ['9780375842207','historical-fiction',{writing:4,focus:'plot',focusScore:3,unputdownable:4,mood:'😕'}],
    'before-coffee': ['9781529029581','japanese-literature',{writing:3,focus:'plot',focusScore:3,unputdownable:4,mood:'😟'}],
    'tales-cafe': ['9781529050868','japanese-literature',{writing:3,focus:'plot',focusScore:4,unputdownable:4,mood:'♡'}],
    'turtles': ['9780525555360','contemporary',null],
    'six-crows': ['9781627792127','fantasy',null],
    'achilles': ['9780062060624','fantasy',null],
    'norwegian-wood': ['9780375704024','japanese-literature',null]
  };
  for(const book of c.books){
    const data=covers[book.id];if(!data)continue;
    book.category=data[1]; book.cover=`${source}${data[0]}-M.jpg`;
    book.coverSource=`https://openlibrary.org/isbn/${data[0]}`;
    book.journalScores=data[2];
  }
  c.books.push(
    {id:'one-us-lying',title:'One of Us Is Lying',author:'Karen M. McManus',category:'murder-mystery',cover:`${source}9780141375632-M.jpg`,coverSource:'https://openlibrary.org/isbn/9780141375632',isSample:false,summary:'On my shelf. I will write what I thought once I find my notes.',rating:null,quote:''},
    {id:'evelyn-hardcastle',title:'The Seven Deaths of Evelyn Hardcastle',author:'Stuart Turton',category:'murder-mystery',cover:`${source}9781408889516-M.jpg`,coverSource:'https://openlibrary.org/isbn/9781408889516',isSample:false,summary:'Another book I remember reading. My thoughts can wait until I dig them out.',rating:null,quote:''}
  );
  const f='assets/photos/';
  const focal={
    'band-years':'joel-piano.webp',
    'nyp':'nyp-class.webp',
    'jjlin':'jj-lin-concert.webp',
    'backstage':'backstage-awards.webp',
    'ob-hk':'obhk-still.webp',
    'last-band':'marching-last.webp',
    'now':'joel-mirror.webp'
  };
  for(const chapter of c.chapters){if(focal[chapter.id]){chapter.image=f+focal[chapter.id];chapter.imageFull=chapter.image;}}
  const nyp = c.chapters.find(ch=>ch.id==='nyp');
  if (nyp) nyp.storyIds=['nyp-change','miss-this'];
  c.chapters.splice(2,0,{
    id:'yep',label:'The Philippines, and a different perspective',title:'a part of myself I had not met yet',date:'2024',
    body:'I went on my first Youth Expedition Programme to the Philippines when I was at NYP. We helped build a classroom, shared a bit of Singaporean culture and I even cooked chicken rice for the locals. I think that trip changed how I looked at things. Being around people who wanted to do something meaningful felt like finding a part of myself I did not know was there.',
    image:'assets/photos/joel-nature.webp',caption:'a little photo for the feeling, not the actual trip',storyIds:['yep-2024','places-that-stayed']
  });
  c.chapters.splice(c.chapters.length-1,0,{
    id:'germany',label:'Learning to live somewhere new',title:'a different rhythm in Germany',date:'September 2026',
    body:'I am spending some time in Germany for an overseas research internship. Everything is a little unfamiliar, which is exactly why I wanted to do it. There are new routines, train rides, coffee stops and so many places I have not seen yet.',
    image:'assets/photos/joel-mirror.webp',caption:'a little portrait from this chapter',storyIds:['germany-growth','places-that-stayed']
  });
  c.stories.push(
    {id:'yep-2024',title:'the classroom, the chicken rice, the people',label:'Youth Expedition Programme · 2024',body:'During my first YEP in the Philippines, we helped build a classroom, shared Singaporean culture and I cooked chicken rice for the locals. Being around people who wanted to do something meaningful felt like finding a part of myself I had not met yet.'},
    {id:'germany-growth',title:'getting out of the comfortable',label:'Germany · 2026',body:'I am in Germany for my internship, and it has reminded me why I like trying new things. I still believe that if I am too comfortable, maybe it is time to get out and see what else is possible.'}
  );
  c.audio={src:'assets/media/joel-piano-bach-aria.mp3',label:'Joel playing Bach, Aria from BWV 828'};
  c.songMoods=[
    {id:'chinese',name:'the C pop version of me',detail:'A concert with Mum, Chinese music, and the songs I keep returning to.',artists:['JJ Lin'],note:'I was at a JJ Lin concert with my mum. A full song list is coming when I have checked my history.'},
    {id:'classical',name:'the piano version of me',detail:'The one who has been playing piano since young, even if I would rather not take requests.',artists:['J. S. Bach'],note:'Aria from BWV 828, the piece I actually recorded.',audio:'assets/media/joel-piano-bach-aria.mp3'},
    {id:'rides',name:'the train ride version of me',detail:'A book in hand, a window seat, nowhere I absolutely need to be.',artists:[],note:'Still digging out the actual songs from my listening history.'},
    {id:'other',name:'the other versions of me',detail:'Different days, different moods, probably the same coffee order.',artists:[],note:'More songs, names and genres as soon as I have them written down.'}
  ];
})();