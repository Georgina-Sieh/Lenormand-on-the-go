(function(){
'use strict';

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const norm=s=>String(s).replace(/[œŒ]/g,'oe').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const firstSent=s=>{const m=String(s).match(/^(.*?[.!?])(?:\s+[A-Z("]|$)/);return m?m[1]:String(s)};
const sent=s=>/[.!?"]$/.test(s)?s:s+'.';
const lead=s=>sent(firstSent(s));
const phrases=s=>String(s).split(/,\s*(?:or\s+)?|\s+or\s+/).map(x=>x.trim()).filter(Boolean);
const shortPh=(s,n)=>phrases(s).slice(0,n||2).join(' or ');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const mem={};
function sget(k,d){try{const v=localStorage.getItem(k);if(v!==null)return JSON.parse(v)}catch(e){} return mem[k]!==undefined?mem[k]:d}
function sset(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function hash(s){let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)}

/*GEN*/

/* ---------- topics ---------- */
const QTOPICS=[['love','Love'],['career','Career'],['money','Money'],['school','School'],['family','Family'],['other','Other']];
/* Older readings used a longer topic list. Their names stay so they still read correctly. */
const TOPIC_NAME={love:'Love',career:'Career',money:'Money',school:'School',family:'Family',other:'Other',
 personal:'Thoughts and psychology',work:'Career',social:'Social and group',health:'Health',general:'General'};
const LENSKEY={love:'love',career:'career',money:'career',school:'career',family:'social',other:'general',personal:'thoughts',work:'career',social:'social',general:'general'};
const FRKEY={love:'love',career:'work',money:'money',school:'work',family:'personal',other:'general',personal:'personal',work:'work',social:'general',health:'health',general:'general'};
const LENSNAME={love:'love and feelings',career:'career and money',thoughts:'thoughts and psychology',social:'social and group',general:'general'};
const tname=t=>TOPIC_NAME[t]||'Other';

/* ---------- spreads (layouts and positions kept from the earlier app) ---------- */
const mdFmt=d=>d.toLocaleDateString(undefined,{month:'short',day:'numeric'});
const dayFmt=d=>d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const addDays=(ts,n)=>new Date(ts+n*86400000);
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const SPREADS={
 3:{label:'3 cards',menu:'Past, present, future',hint:'Past, present and future, read as one sentence.',kind:'line',n:3,center:1,
    pos:['Past','Present','Future'],pairs:[[0,1],[1,2]],mirrors:[[0,2]],flank:[0,1,2]},
 sca:{label:'Situation and advice',menu:'Situation, challenge, advice, outcome',hint:'The situation, what is in the way, what helps, and where it lands.',kind:'line',n:4,center:1,
    pos:['The situation','The challenge','The advice','The outcome'],pairs:[[0,1],[1,2],[2,3]],mirrors:[[0,3],[1,2]],flank:[0,1,2]},
 5:{label:'5 cards',menu:'Heart in the middle',hint:'Background and recent past, the heart in the middle, then near future and outcome.',kind:'line',n:5,center:2,
    pos:['Background','Recent past','Heart of the matter','Near future','Outcome'],pairs:[[0,1],[1,2],[2,3],[3,4]],mirrors:[[0,4],[1,3]],flank:[1,2,3]},
 month:{label:'Month ahead',menu:'Month ahead',hint:'One card for the month as a whole, then one for each week.',kind:'line',n:5,center:0,
    posFn:ts=>['The month at large',...[0,1,2,3].map(w=>'Week '+(w+1)+' ('+mdFmt(addDays(ts,w*7))+' to '+mdFmt(addDays(ts,w*7+6))+')')],
    pairs:[[0,1],[1,2],[2,3],[3,4]],mirrors:[[1,4],[2,3]]},
 rel:{label:'Relationship',menu:'Relationship',hint:'You, them, what draws you together, what strains it, what it needs, and where it is heading.',kind:'box',cols:3,n:6,center:2,
    pos:['You','Them','What draws you together','What strains it','What it needs','Where it is heading'],
    pairs:[[0,1],[0,2],[1,2],[3,4],[4,5]],mirrors:[[0,5],[1,3]],flank:[0,2,1]},
 7:{label:'7 cards',menu:'Heart in the middle',hint:'Three cards behind, the heart in the middle, three ahead, with mirror pairs around the center.',kind:'line',n:7,center:3,
    pos:['Root','Recent past','Fading influence','Heart of the matter','Near future','Developing','Outcome'],
    pairs:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],mirrors:[[0,6],[1,5],[2,4]],flank:[2,3,4]},
 week:{label:'Week ahead',menu:'Week ahead',hint:'One card for each of the next seven days, starting today.',kind:'line',n:7,center:3,
    posFn:ts=>range(0,6).map(i=>dayFmt(addDays(ts,i))),
    pairs:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],mirrors:[[0,6],[1,5],[2,4]],flank:[2,3,4]},
 9:{label:'9 cards',menu:'3 by 3 box',hint:'Top row past, middle row present, bottom row future, with the center card as the heart.',kind:'box',cols:3,n:9,center:4,
    pos:['Past, left','Past, middle','Past, right','Present, left','Heart of the matter','Present, right','Future, left','Future, middle','Outcome'],
    pairs:[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8]],mirrors:[[0,8],[2,6],[1,7],[3,5]],flank:[3,4,5]},
 year:{label:'Year ahead',menu:'Year ahead',hint:'One card for each of the next twelve months, starting this month.',kind:'box',cols:4,n:12,center:null,
    posFn:ts=>{const d=new Date(ts);return range(0,11).map(i=>new Date(d.getFullYear(),d.getMonth()+i,1).toLocaleDateString(undefined,{month:'short',year:'numeric'}))},
    pairs:range(0,10).map(i=>[i,i+1]),mirrors:[[0,11],[5,6]]}
};
const ORDER=['3','sca','5','month','rel','7','week','9','year'];
/* Shelf look for each spread: spine title, colour, emblem and height. */
const SHELF={
 '3':{spine:'Three cards',c:'#B8798C',e:'moon',h:236},
 sca:{spine:'Situation',c:'#6E8FB8',e:'key',h:220},
 '5':{spine:'Heart of five',c:'#8C6FA6',e:'heart',h:252},
 month:{spine:'Month ahead',c:'#8FA889',e:'leaf',h:230},
 rel:{spine:'Relationship',c:'#C98B6B',e:'rings',h:262},
 '7':{spine:'Heart of seven',c:'#5F9A9A',e:'star',h:244},
 week:{spine:'Week ahead',c:'#C9A15C',e:'sun',h:226},
 '9':{spine:'Three by three',c:'#7A7FC4',e:'clover',h:248},
 year:{spine:'Year ahead',c:'#A3866A',e:'crown',h:270}};
const BOOK_COLORS=['#7A7FC4','#B8798C','#8FA889','#C98B6B','#5F9A9A','#8C6FA6','#C9A15C','#6E8FB8','#A3866A'];
const BOOK_EMBLEMS=['star','moon','heart','leaf','key','clover','sun','rings','crown'];
const spreadName=k=>SPREADS[k]?SPREADS[k].menu+' ('+SPREADS[k].n+' cards)':'Spread';
const posFor=(k,ts)=>{const sp=SPREADS[k];return sp.posFn?sp.posFn(ts):sp.pos};

/* ---------- card name matching (English, French, numbers, small typos) ---------- */
const EXTRA={1:['horseman'],12:['bird','owls','owl','oiseau'],16:['stars','etoile'],23:['mouse'],22:['crossroad','paths','path','fork','chemin'],11:['birch','rods','rod','verge'],
 10:['sickle'],30:['lily','lilly','lys'],9:['flowers'],28:['homme'],29:['femme'],34:['poisson'],6:['nuage'],17:['swan']};
const ALIASES=[];
Object.values(CARDS).forEach(c=>{ALIASES.push([norm(c.name),c.n]);ALIASES.push([norm(c.fr).replace(/^(le |la |les |l')/,''),c.n]);(EXTRA[c.n]||[]).forEach(a=>ALIASES.push([a,c.n]))});
function lev(a,b){const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i]}for(let j=1;j<=n;j++)d[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function matchToken(t){
 if(/^\d+$/.test(t)){const n=+t;return n>=1&&n<=36?n:0}
 const ex=ALIASES.find(a=>a[0]===t);if(ex)return ex[1];
 if(t.length>=3){const s=new Set(ALIASES.filter(a=>a[0].startsWith(t)).map(a=>a[1]));if(s.size===1)return [...s][0]}
 if(t.length>=4){let best=0,bd=9,tie=false;const lim=t.length>=7?2:1;
  for(const [a,n] of ALIASES){if(a.length<4)continue;const d=lev(t,a);if(d<=lim){if(d<bd){bd=d;best=n;tie=false}else if(d===bd&&n!==best)tie=true}}
  if(best&&!tie)return best}
 return 0}
function parseCards(text,N){
 const toks=norm(text).split(/[^a-z0-9]+/).filter(Boolean);
 const nums=[],bad=[],dup=[],extra=[];
 for(const t of toks){const n=matchToken(t);
  if(!n){bad.push(t);continue}
  if(nums.includes(n)){dup.push(n);continue}
  if(nums.length>=N){extra.push(n);continue}
  nums.push(n)}
 return{nums,bad,dup,extra}}

/* ---------- topic and question type detection ---------- */
function detectTopic(q){
 const s=norm(q);
 const T=[['love',/\b(love|relationship|partner|boyfriend|girlfriend|husband|wife|ex|crush|dating|date|marriage|marry|romance|romantic|soulmate|situationship|feelings|text me|ghost\w*|between us|with him|with her|about him|about her|into me|he|him|she)\b/g],
  ['career',/\b(job|career|work(?! out|s out|ed out|ing out)|boss|interview|promotion|coworker|colleague|business|hired|offer|company|resume|application|applications|applied|internship|intern|hiring|hire)\b/g],
  ['money',/\b(money|pay|paid|salary|financial|finances|rent|debt|loan|income|afford|invest|savings|bills|raise|budget)\b/g],
  ['school',/\b(school|class|classes|exam|exams|test|quiz|grade|grades|professor|teacher|college|university|semester|homework|course|courses|gpa|major|degree|study|studying|midterm|midterms|finals|scholarship|campus)\b/g],
  ['family',/\b(mom|dad|mother|father|sister|brother|siblings?|family|parents?|cousin|aunt|uncle|grandma|grandpa|grandmother|grandfather|son|daughter)\b/g]];
 let best='other',bc=0;
 for(const [t,re] of T){const m=s.match(re);let c=m?m.length:0;if(t==='love'&&m)c-=m.filter(w=>/^(he|him|she)$/.test(w)).length*0.5;if(c>bc){bc=c;best=t}}
 return best}
const looksYesNo=q=>/^\s*(will|should|is|are|am|does|do|did|can|could|would|has|have|was)\b/i.test(q);

/* ---------- card meanings for a reading ---------- */
const notes=sget('lenormand.notes.v1',{});
const saveNotes=()=>sset('lenormand.notes.v1',notes);
function lensText(c,topic){if(topic==='health')return c.c.health;return c.lens[LENSKEY[topic]||'general']||c.lens.general}
function frText(c,topic){return c.c[FRKEY[topic]||'general']||c.c.general}
function pairText(A,B){const k=[A.n,B.n].sort((x,y)=>x-y).join('-');const p=PAIRS[k];return p?p.t:cap(shortPh(A.asNoun,2))+' that is '+shortPh(B.asMod,2)+'.'}
const isWritten=(A,B)=>!!PAIRS[[A.n,B.n].sort((x,y)=>x-y).join('-')];
function pairTone(A,B){const s=A.v+B.v;return s>=2?'both bright':s<=-2?'both heavy':'mixed'}
function neighbors(i,sp){
 const out=[];
 if(sp.kind==='line'){if(i>0)out.push([i-1,'left']);if(i<sp.n-1)out.push([i+1,'right'])}
 else{const cols=sp.cols||3,rows=Math.ceil(sp.n/cols),r=Math.floor(i/cols),c=i%cols;
  if(c>0)out.push([i-1,'left']);if(c<cols-1&&i+1<sp.n)out.push([i+1,'right']);if(r>0)out.push([i-cols,'above']);if(r<rows-1&&i+cols<sp.n)out.push([i+cols,'below'])}
 return out}
function analyze(r){
 const sp=SPREADS[r.spreadId],topic=r.topic||'other';
 const cs=r.cards.map(x=>CARDS[x.card]),pos=r.cards.map(x=>x.position);
 const cx=c=>lensText(c,topic);
 const mk=([a,b])=>({a,b,text:pairText(cs[a],cs[b]),tone:pairTone(cs[a],cs[b]),written:isWritten(cs[a],cs[b])});
 const sigs=[];
 [[r.significator,'you'],[r.sigOther,'the other person']].forEach(([s,role])=>{
  const n=+s;if(!n)return;const S=CARDS[n];const idx=cs.findIndex(c=>c.n===n);
  if(idx<0){sigs.push({n,text:S.name+' ('+role+') did not come up in this spread.'});return}
  const nb=neighbors(idx,sp).map(([j,d])=>cs[j].name+' on the '+d);
  sigs.push({n,idx,text:S.name+' ('+role+') sits at '+pos[idx]+(nb.length?', with '+nb.join(', '):'')+'.'})});
 return{sp,pos,cs,topic,cx,pairs:sp.pairs.map(mk),mirrors:sp.mirrors.map(mk),sigs}}

/* ---------- storage ---------- */
const K={r:'lenormand.v2.readings',b:'lenormand.v2.books',e:'lenormand.v2.entries',cur:'lenormand.v2.current',d:'lenormand.v2.draft'};
let readings=sget(K.r,null),books=sget(K.b,null),entries=sget(K.e,null);
function saveAll(){sset(K.r,readings);sset(K.b,books);sset(K.e,entries)}
function newBook(title,ts){const b={id:uid(),title:title,createdAt:ts||Date.now(),color:BOOK_COLORS[books.length%BOOK_COLORS.length],emblem:BOOK_EMBLEMS[books.length%BOOK_EMBLEMS.length]};books.push(b);return b}
/* Readings saved by the earlier version become journal entries: your own in "My readings", other people's in a book per name. */
function importV1(list){
 let add=0;
 (Array.isArray(list)?list:[]).forEach(o=>{
  if(!o||!Array.isArray(o.cards)||!SPREADS[o.spread]||o.cards.length!==SPREADS[o.spread].n)return;
  const id=o.id||uid();if(readings.some(x=>x.id===id))return;
  const ts=o.ts||Date.now(),pos=posFor(String(o.spread),ts);
  const rd={id,createdAt:ts,spreadId:String(o.spread),question:o.question||'',topic:TOPIC_NAME[o.topic]?o.topic:'general',questionType:o.yesno?'yesno':'open',
   significator:String(o.sigSelf||'0'),sigOther:String(o.sigOther||'0'),drawMode:'unknown',cards:o.cards.map((n,i)=>({position:pos[i],card:n}))};
  const title=o.who==='other'?'For '+(String(o.name||'').trim()||'others'):'My readings';
  const bk=books.find(b=>b.title===title)||newBook(title,ts);
  readings.push(rd);
  entries.push({id:uid(),readingId:id,bookId:bk.id,notes:o.note?[{ts,text:o.note}]:[],result:o.result||'',createdAt:ts,updatedAt:ts});add++});
 return add}
if(!Array.isArray(readings)||!Array.isArray(books)||!Array.isArray(entries)){readings=[];books=[];entries=[];importV1(sget('lenormand.readings.v1',[]));saveAll()}
let current=sget(K.cur,null);
if(current&&(!current.reading||!SPREADS[current.reading.spreadId]))current=null;
const saveCur=()=>sset(K.cur,current);
const draft=Object.assign({spread:'5',question:'',topic:'other',topicTouched:false,qtype:'open',qtypeTouched:false,sigSelf:'0',sigOther:'0',cards:[],text:''},sget(K.d,{}));
if(!SPREADS[draft.spread])draft.spread='5';
const saveDraft=()=>sset(K.d,draft);
const state={anim:null,bookSel:null,openAnim:false,mountedBook:null,exp:null};
let theme=sget('lenormand.theme','auto');

/* ---------- icons (drawn shapes only) ---------- */
const P={
 books:'<path d="M4 20V5h4v15M8 20V8h4v12M13.5 20.5l-1.2-11.8 3.9-.4 1.2 11.8zM3 20.5h18"/>',
 journal:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
 cards:'<rect x="3.5" y="6" width="10" height="14" rx="2" transform="rotate(-8 8.5 13)"/><rect x="10" y="4" width="10" height="14" rx="2" transform="rotate(8 15 11)"/>',
 chev:'<path d="M6 9l6 6 6-6"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 next:'<path d="M9 5l7 7-7 7"/>',
 shuffle:'<path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6C14.3 16 15.5 17 17.5 17H21M3 17h3.5c1.2 0 2.1-.4 2.9-1.1M15 8.1c.7-.7 1.6-1.1 2.5-1.1H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 hand:'<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6.5 7-2.6 0-4-1.2-5.4-3.4L3.7 14a1.5 1.5 0 0 1 2.5-1.6L8 14.5"/>',
 save:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 pen:'<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5zM13.5 7l3 3"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 out:'<path d="M12 3v12M7 10l5 5 5-5M5 19h14"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 move:'<path d="M4 12h13M13 7l5 5-5 5M4 5v14"/>',
 swirl:'<path d="M3 15c3-8 11-10 14-5s-2 8-5 6 0-7 6-7 5 4 3 6"/>',
 moon:'<path d="M15 3a9 9 0 1 0 6 13.5A7.5 7.5 0 0 1 15 3z" fill="currentColor" stroke="none"/>',
 key:'<circle cx="8" cy="8" r="4.5"/><path d="M11.2 11.2L20 20M16.5 16.5l2-2M18.5 18.5l2-2"/>',
 heart:'<path d="M12 20s-7.5-4.6-9-9.3C2 7 4.6 4.5 7.4 4.5c1.9 0 3.5 1 4.6 2.6 1.1-1.6 2.7-2.6 4.6-2.6 2.8 0 5.4 2.5 4.4 6.2C19.5 15.4 12 20 12 20z" fill="currentColor" stroke="none"/>',
 leaf:'<path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15zM5 19l8-8"/>',
 star:'<path d="M12 2.5c.9 5.6 2.9 7.6 9.5 9.5-6.6 1.9-8.6 3.9-9.5 9.5-.9-5.6-2.9-7.6-9.5-9.5 6.6-1.9 8.6-3.9 9.5-9.5z" fill="currentColor" stroke="none"/>',
 sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
 rings:'<circle cx="9" cy="13" r="5.5"/><circle cx="15" cy="13" r="5.5"/><path d="M13 4.5l2-2 2 2-2 2z" fill="currentColor"/>',
 clover:'<circle cx="12" cy="7.5" r="3.4" fill="currentColor"/><circle cx="7.5" cy="12" r="3.4" fill="currentColor"/><circle cx="16.5" cy="12" r="3.4" fill="currentColor"/><circle cx="12" cy="15.5" r="3.4" fill="currentColor"/><path d="M12 15.5c0 3 1 5 3 6.5"/>',
 crown:'<path d="M3.5 18l1.5-10 5 4.5 2-7 2 7 5-4.5 1.5 10zM4 21h16"/>'
};
const svg=(n,cls)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(cls?' class="'+cls+'"':'')+'>'+(P[n]||'')+'</svg>';
const FLOURISH='<svg class="flourish" viewBox="0 0 150 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 9h46c8 0 10-7 16-7s7 6 2 7-6-5 1-6M148 9h-46c-8 0-10 7-16 7s-7-6-2-7 6 5-1 6"/><path d="M75 4c.6 3 1.6 4 4.6 4.6-3 .6-4 1.6-4.6 4.6-.6-3-1.6-4-4.6-4.6 3-.6 4-1.6 4.6-4.6z" fill="currentColor" stroke="none"/></svg>';

/* ---------- card pictures ----------
   Each card loads from cards/<number>.svg and the back from cards/back.svg, so new art drops in with no code changes.
   If a picture is missing, a plain drawn card takes its place. */
const cardImg=(n,eager)=>{const c=CARDS[n];return '<img class="cimg" src="cards/'+n+'.svg" alt="'+esc(c.n+'. '+c.name)+'" data-n="'+n+'"'+(eager?'':' loading="lazy"')+' draggable="false">'};
const backImg=()=>'<img class="cimg" src="cards/back.svg" alt="" data-n="back" draggable="false">';
document.addEventListener('error',e=>{
 const t=e.target;if(!(t instanceof HTMLImageElement)||!t.classList.contains('cimg'))return;
 const n=t.dataset.n,d=document.createElement('div');
 if(n==='back')d.className='cback';
 else{const c=CARDS[n];d.className='cface';d.setAttribute('role','img');d.setAttribute('aria-label',t.alt);d.innerHTML='<b>'+c.n+'</b><span>'+esc(c.name)+'</span>'}
 t.replaceWith(d)},true);

/* ---------- toast, sheet, copy, confirm, export ---------- */
let toastT;
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},2600)}
let sheetReturn=null,sheetResolve=null;
function openSheet(html,wide){
 sheetReturn=document.activeElement;
 const box=$('#sheetBox');box.className='box'+(wide?' wide':'');
 box.innerHTML='<button type="button" class="iconbtn x" data-act="closeSheet" aria-label="Close">'+svg('x')+'</button>'+html;
 $('#sheet').hidden=false;box.scrollTop=0;
 const f=box.querySelector('input,textarea,[data-focus]')||box.querySelector('.x');if(f)f.focus({preventScroll:true})}
function closeSheet(v){
 if($('#sheet').hidden)return;$('#sheet').hidden=true;$('#sheetBox').innerHTML='';
 if(sheetResolve){const r=sheetResolve;sheetResolve=null;r(!!v)}
 if(sheetReturn&&document.contains(sheetReturn))sheetReturn.focus({preventScroll:true});sheetReturn=null}
function confirmBox(title,text,ok){
 return new Promise(res=>{openSheet('<h2 id="sheetTitle">'+esc(title)+'</h2><p class="hint" style="margin:6px 0 20px">'+esc(text)+'</p>'+
  '<div class="row"><button type="button" class="btn danger" data-act="sheetYes" data-focus>'+svg('trash')+esc(ok)+'</button><button type="button" class="btn soft" data-act="closeSheet">Cancel</button></div>');sheetResolve=res})}
function showText(title,text){openSheet('<h2 id="sheetTitle">'+esc(title)+'</h2><p class="hint" style="margin-bottom:12px">Copying was blocked here, so select the text below and copy it.</p><textarea readonly rows="12" id="showTxt">'+esc(text)+'</textarea>');const t=$('#showTxt');t.focus();t.select()}
function copyText(text,label){
 const fail=()=>showText(label,text);
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(()=>toast('Copied '+label),fail);else fail()}catch(e){fail()}}
function exportSheet(name,text,type){
 state.exp={name,text,type};
 openSheet('<h2 id="sheetTitle">Export ready</h2><p class="hint" style="margin-bottom:14px">'+esc(name)+'. Download it as a file, or copy the text if downloads are blocked where you opened this app.</p>'+
  '<div class="row" style="margin-bottom:14px"><button type="button" class="btn" data-act="expDownload" data-focus>'+svg('out')+'Download file</button><button type="button" class="btn soft" data-act="expCopy">'+svg('copy')+'Copy text</button></div>'+
  '<textarea readonly rows="8" aria-label="Export text">'+esc(text)+'</textarea>')}
let dlApi=null;
try{const u=window.claude&&window.claude.use&&window.claude.use('downloads');if(u&&u.then)u.then(x=>{dlApi=x},()=>{})}catch(e){}
function downloadFile(name,text,type){
 if(dlApi){dlApi.save({filename:name,data:text}).then(()=>toast('Saved '+name),err=>{const c=err&&err.code;toast(c==='declined'?'Download cancelled':c==='rate_limited'?'One moment, then try again':'Saving is not available here. Use Copy text.')});return}
 try{const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Download started. If nothing appears, use Copy text.')}
 catch(e){toast('Downloads are blocked here. Use Copy text.')}}

/* ---------- dates ---------- */
const fmtDate=ts=>new Date(ts).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
const fmtTime=ts=>new Date(ts).toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'book';

/* ---------- Copy for Claude ---------- */
function sigLine(r){
 const a=+r.significator?CARDS[+r.significator].name+' (you)':'',b=+r.sigOther?CARDS[+r.sigOther].name+' (other person)':'';
 return [a,b].filter(Boolean).join(', ')||'None'}
function claudeText(r){
 const a=analyze(r),sp=a.sp,lens=LENSNAME[r.topic==='health'?'general':(LENSKEY[r.topic]||'general')];
 const pl=p=>a.cs[p.a].name+' + '+a.cs[p.b].name+(p.written?' (written combination)':'')+': '+p.text;
 const L=['Please interpret this Lenormand reading (French tradition, 36 card deck).','',
  'Question: '+(r.question||'(no question written)'),
  'Topic: '+tname(r.topic),
  'Question type: '+(r.questionType==='yesno'?'Yes or no':'Open question'),
  'Significator: '+sigLine(r),
  'Spread: '+spreadName(r.spreadId),
  'Date: '+fmtDate(r.createdAt)+(r.drawMode==='auto'?' (cards drawn by the app)':r.drawMode==='manual'?' (cards drawn by hand)':''),
  '','POSITIONS',...a.cs.map((c,i)=>(i+1)+'. '+a.pos[i]+': '+c.name),
  '','CARD NOTES (meaning through the '+lens+' lens | as a subject | as a describer | French school note)',
  ...a.cs.map((c,i)=>(i+1)+'. '+c.name+' | '+a.cx(c)+' | '+c.asNoun+' | '+c.asMod+' | '+lead(frText(c,r.topic))+(notes[c.n]?' | my note: '+notes[c.n]:'')),
  '','NEIGHBOR PAIRS (the first card is the subject, the second describes it)',...a.pairs.map(pl),
  '','MIRROR PAIRS (cards opposite each other)',...a.mirrors.map(pl)];
 if(a.sigs.length)L.push('','SIGNIFICATOR PLACEMENT',...a.sigs.map(s=>s.text));
 L.push('','HOW TO READ IT',
  '1. Use only the card data above. Do not add outside meanings or predict beyond what the cards say.',
  '2. Translate every card through the '+lens+' lens. Do not recite keywords.',
  '3. Read neighbor pairs as one blended idea: the first card is the subject and the second describes it.',
  sp.flank?'4. Point out push and pull around the center card ('+a.pos[sp.flank[1]]+'): do the cards on either side lean the same way or opposite ways?':'4. Point out where bright and heavy cards sit next to each other.',
  '5. Use the mirror pairs and earlier against later cards to show how things move from start to finish.',
  '6. Keep the position order, tie everything back to the question, and skip disclaimers.',
  '7. Keep it to about 250 words unless I ask for more.',
  'Format: '+(r.questionType==='yesno'?'a bolded yes, no or not yet in 2 to 3 sentences':'a bolded direct answer in 2 to 3 sentences')+', then what is happening now, what led here, and where it goes next.');
 return L.join('\n')}

/* ---------- navigation, top bar and quick pick ---------- */
const NAV=[['spreads','Spreads','books'],['journal','Journal','journal'],['cards','Cards','cards']];
function renderChrome(section,title){
 $('#nav').innerHTML=NAV.map(([id,l,ic])=>'<button type="button" data-act="nav" data-v="'+id+'" class="'+(id===section?'on':'')+'"'+(id===section?' aria-current="page"':'')+'>'+svg(ic)+l+'</button>').join('');
 $('#themes').innerHTML=['auto','light','dark'].map(v=>'<button type="button" data-act="theme" data-v="'+v+'" class="'+(theme===v?'on':'')+'" aria-pressed="'+(theme===v)+'">'+cap(v)+'</button>').join('');
 $('#ttl').textContent=title||'';
 $('#qp').innerHTML='<button type="button" class="qp-btn" id="qpBtn" data-act="qp" aria-haspopup="true" aria-expanded="false">Quick pick'+svg('chev')+'</button>'}
function openQP(){
 const qp=$('#qp');if(qp.querySelector('.qp-menu')){closeQP();return}
 const m=document.createElement('div');m.className='qp-menu';m.setAttribute('role','menu');
 m.innerHTML=ORDER.map(k=>'<button type="button" role="menuitem" data-act="quick" data-v="'+k+'"><span class="dot" style="--c:'+SHELF[k].c+'"></span>'+esc(SPREADS[k].menu)+'<small>'+SPREADS[k].n+'</small></button>').join('');
 qp.appendChild(m);$('#qpBtn').setAttribute('aria-expanded','true');m.querySelector('button').focus()}
function closeQP(){const m=$('.qp-menu');if(m)m.remove();const b=$('#qpBtn');if(b)b.setAttribute('aria-expanded','false')}
function setNav(open){document.body.classList.toggle('navopen',open);$('#menuBtn').setAttribute('aria-expanded',String(open));if(open){const b=$('#nav button.on')||$('#nav button');if(b)b.focus()}}

/* ---------- routing ---------- */
function go(h){if(location.hash==='#'+h)render();else location.hash=h}
function render(){
 closeQP();setNav(false);if(!$('#sheet').hidden)closeSheet();
 const p=decodeURIComponent(location.hash.replace(/^#\/?/,'')).split('/'),page=p[0]||'spreads';
 if(page!=='book')state.mountedBook=null;
 switch(page){
  case 'ask':viewAsk(p[1]);break;
  case 'pick':viewPick();break;
  case 'reading':viewReading();break;
  case 'r':viewSaved(p[1]);break;
  case 'journal':viewJournal();break;
  case 'book':viewBook(p[1]);return;
  case 'cards':viewCards();break;
  default:viewShelf()}
 window.scrollTo(0,0)}
window.addEventListener('hashchange',render);

/* ---------- bookshelf ----------
   Structure and motion follow the Bookshelf component by starc007 on 21st.dev: a row of spines, and the one you pick
   slides out, turns to show its cover while the others make room. Rebuilt here in plain CSS and JavaScript. */
function shelfHTML(items){
 return '<div class="shelf" data-shelf>'+items.map(it=>
  '<button type="button" class="bk'+(it.cls?' '+it.cls:'')+'" data-act="'+it.act+'" data-v="'+esc(it.id)+'" style="--c:'+it.c+';--h:'+it.h+'px" aria-label="'+esc(it.label)+'">'+
  '<span class="bk3d"><span class="spine">'+svg(it.e)+'<span class="st">'+esc(it.spine)+'</span><span class="sn">'+esc(it.count)+'</span></span>'+
  '<span class="cover">'+svg(it.e)+'<b>'+esc(it.title)+'</b><small>'+esc(it.sub)+'</small></span></span></button>').join('')+'</div>'}
/* Lay the spines out in rows that fit the screen, each on its own plank. */
function layoutShelf(){
 $$('[data-shelf]').forEach(sh=>{
  const bks=[...sh.querySelectorAll('.bk')];if(!bks.length)return;
  const w=sh.clientWidth-16,per=Math.max(3,Math.floor((w+5)/51));
  const rows=Math.ceil(bks.length/per),size=Math.ceil(bks.length/rows);
  sh.innerHTML='';
  for(let i=0;i<bks.length;i+=size){const row=document.createElement('div');row.className='shelfrow';bks.slice(i,i+size).forEach(b=>{b.classList.remove('out','lft','make-l','make-r');row.appendChild(b)});
   const pl=document.createElement('div');pl.className='plank';sh.appendChild(row);sh.appendChild(pl)}})}
let shelfBusy=false;
function pullBook(btn,done){
 if(shelfBusy)return;
 if(reduced()){done();return}
 shelfBusy=true;
 const row=btn.parentElement,bks=[...row.querySelectorAll('.bk')],i=bks.indexOf(btn);
 const left=bks.length>1&&i>=bks.length/2;
 bks.forEach((b,j)=>{if(left&&j<i)b.classList.add('make-l');if(!left&&j>i)b.classList.add('make-r')});
 btn.classList.add('out');if(left)btn.classList.add('lft');
 setTimeout(()=>{shelfBusy=false;done()},820)}
let resizeT;
window.addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(layoutShelf,150)});

/* ---------- Spreads: the shelf ---------- */
function viewShelf(){
 renderChrome('spreads','Spreads');
 $('#view').innerHTML='<div class="stack"><div><p class="eyebrow">Spreads</p><h1>Pick a book from the shelf</h1>'+FLOURISH+
  '<p class="hint">Each book is a spread. Tap one and it opens to the question page.</p></div>'+
  shelfHTML(ORDER.map(k=>({act:'spread',id:k,c:SHELF[k].c,h:SHELF[k].h,e:SHELF[k].e,spine:SHELF[k].spine,count:SPREADS[k].n,title:SPREADS[k].menu,sub:SPREADS[k].n+' cards',label:spreadName(k)})))+
  '<section class="paper swirl"><h3>Doing several readings in a row?</h3><p class="hint" style="margin-top:6px">Use Quick pick in the top corner on any page. It skips the shelf and goes straight to the question page for that spread.</p></section></div>';
 layoutShelf()}

/* ---------- question page ---------- */
function startSpread(k){
 if(draft.spread!==k){draft.spread=k}
 draft.cards=[];draft.text='';draft.question='';draft.topicTouched=false;draft.qtypeTouched=false;draft.topic='other';draft.qtype='open';
 saveDraft();go('ask/'+k)}
function sigButton(which,label){
 const n=+draft[which];
 return '<button type="button" class="sigbtn" data-act="sigpick" data-v="'+which+'">'+(n?'<span class="thumb">'+cardImg(n,true)+'</span>':'<span class="none"></span>')+
  '<span><b>'+label+'</b><span>'+(n?esc(CARDS[n].name):'None')+'</span></span></button>'}
function viewAsk(k){
 if(k&&SPREADS[k]&&k!==draft.spread){draft.spread=k;draft.cards=[];draft.text='';saveDraft()}
 k=draft.spread;const sp=SPREADS[k],sh=SHELF[k];
 renderChrome('spreads','Ask your question');
 $('#view').innerHTML='<div class="stack">'+
  '<section class="paper swirl"><div class="askhead"><div class="minicover" style="--c:'+sh.c+'">'+svg(sh.e)+'</div>'+
   '<div><p class="eyebrow">'+sp.n+' cards</p><h1>'+esc(sp.menu)+'</h1><p class="hint" style="margin-top:6px">'+esc(sp.hint)+'</p>'+
   '<button type="button" class="btn sm soft" data-act="nav" data-v="spreads" style="margin-top:12px">'+svg('books')+'Back to the shelf</button></div></div>'+
   '<div class="poschips" aria-label="Positions">'+posFor(k,Date.now()).map((p,i)=>'<span>'+(i+1)+'. '+esc(p)+'</span>').join('')+'</div></section>'+
  '<section class="paper stack">'+
   '<div><label class="lab" for="q">Your question</label><textarea id="q" rows="3" placeholder="What do you want to ask?">'+esc(draft.question)+'</textarea></div>'+
   '<div><span class="lab" id="topicLab">Topic</span><div class="chips" id="topics" role="group" aria-labelledby="topicLab">'+QTOPICS.map(([v,l])=>'<button type="button" class="chip'+(draft.topic===v?' on':'')+'" data-act="topic" data-v="'+v+'" aria-pressed="'+(draft.topic===v)+'">'+l+'</button>').join('')+'</div></div>'+
   '<div><span class="lab" id="qtLab">Question type</span><div class="chips" id="qtypes" role="group" aria-labelledby="qtLab">'+[['open','Open question'],['yesno','Yes or no']].map(([v,l])=>'<button type="button" class="chip'+(draft.qtype===v?' on':'')+'" data-act="qtype" data-v="'+v+'" aria-pressed="'+(draft.qtype===v)+'">'+l+'</button>').join('')+'</div></div>'+
   '<div><span class="lab">Significator <span class="mut">(optional)</span></span><div class="sigs">'+sigButton('sigSelf','Card for you')+sigButton('sigOther','Card for another person')+'</div>'+
    '<p class="hint" style="margin-top:8px">Pick any card from the deck to stand for you, and one for someone else if the question is about them. Leave them on None to skip.</p></div>'+
  '</section>'+
  '<div class="go"><button type="button" class="btn big" data-act="drawme">'+svg('shuffle')+'Draw for me</button><button type="button" class="btn big soft" data-act="drewown">'+svg('hand')+'I drew my own</button></div>'+
 '</div>'}
function syncChips(id,val){$$('#'+id+' .chip').forEach(b=>{const on=b.dataset.v===val;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
function sigSheet(which){
 const cur=+draft[which];
 openSheet('<h2 id="sheetTitle">'+(which==='sigSelf'?'Card for you':'Card for another person')+'</h2><p class="hint" style="margin-bottom:14px">Tap a card, or choose None.</p>'+
  '<div class="row" style="margin-bottom:16px"><button type="button" class="btn sm'+(cur?' soft':'')+'" data-act="sigset" data-w="'+which+'" data-v="0" data-focus>None</button>'+
  '<button type="button" class="btn sm soft" data-act="sigset" data-w="'+which+'" data-v="29">Woman</button><button type="button" class="btn sm soft" data-act="sigset" data-w="'+which+'" data-v="28">Man</button></div>'+
  '<div class="grid36">'+Object.values(CARDS).map(c=>'<button type="button" class="gcard" data-act="sigset" data-w="'+which+'" data-v="'+c.n+'">'+(cur===c.n?'<span class="ord">'+svg('check')+'</span>':'')+cardImg(c.n)+'<span class="cap"><small>'+c.n+'</small>'+esc(c.name)+'</span></button>').join('')+'</div>',true)}
function newReading(cards,mode){
 const ts=Date.now(),pos=posFor(draft.spread,ts);
 return{id:uid(),createdAt:ts,spreadId:draft.spread,question:draft.question.trim(),topic:draft.topic,questionType:draft.qtype,significator:draft.sigSelf,sigOther:draft.sigOther,drawMode:mode,
  cards:cards.map((n,i)=>({position:pos[i],card:n}))}}
function rnd(n){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}catch(e){return Math.floor(Math.random()*n)}}
function drawForMe(){
 const N=SPREADS[draft.spread].n,pool=range(1,36),cards=[];
 while(cards.length<N)cards.push(pool.splice(rnd(pool.length),1)[0]);
 current={reading:newReading(cards,'auto'),entryId:null};saveCur();state.anim='deal';go('reading')}

/* ---------- I drew my own: the deck in pick mode ---------- */
function viewPick(){
 const sp=SPREADS[draft.spread];
 renderChrome('spreads','Tap the cards you drew');
 $('#view').innerHTML='<div class="stack">'+
  '<section class="paper pickbar" aria-live="polite"><div class="row"><div style="min-width:0"><p class="eyebrow">'+esc(sp.menu)+' · '+sp.n+' cards</p><h2 id="pkTitle"></h2></div></div>'+
   '<div class="slots" id="slots"></div>'+
   '<div class="row"><button type="button" class="btn sm soft" data-act="pkUndo" id="pkUndo">'+svg('back')+'Undo</button><button type="button" class="btn sm soft" data-act="pkClear" id="pkClear">Clear</button><span class="spacer"></span>'+
   '<button type="button" class="btn sm" data-act="pkDone" id="pkDone">Show the reading'+svg('next')+'</button></div></section>'+
  '<div><label class="lab" for="cardText">Or type them in order</label><input type="text" id="cardText" autocomplete="off" spellcheck="false" placeholder="Rider, Clover, Fish" value="'+esc(draft.text)+'"><p class="hint" id="pkStatus" style="margin-top:6px"></p></div>'+
  '<div class="grid36" id="pkGrid"></div></div>';
 refreshPick(null)}
function refreshPick(parsed){
 const sp=SPREADS[draft.spread],N=sp.n,cs=draft.cards,pos=posFor(draft.spread,Date.now()),left=N-cs.length;
 $('#pkTitle').textContent=left?'Card '+(cs.length+1)+' of '+N+': '+pos[cs.length]:'All '+N+' cards are in';
 $('#slots').innerHTML=pos.map((p,i)=>{const n=cs[i];return '<div class="slot'+(i===cs.length?' next':'')+'">'+(n?cardImg(n,true):'<span class="emp">'+(i+1)+'</span>')+'<span class="lbl" title="'+esc(p)+'">'+esc(n?CARDS[n].name:p)+'</span></div>'}).join('');
 $('#pkGrid').innerHTML=Object.values(CARDS).map(c=>{const k=cs.indexOf(c.n);return '<button type="button" class="gcard" data-act="pk" data-v="'+c.n+'"'+(k>=0||!left?' disabled':'')+' aria-label="'+esc(c.n+'. '+c.name)+(k>=0?', already picked as card '+(k+1):'')+'">'+(k>=0?'<span class="ord">'+(k+1)+'</span>':'')+cardImg(c.n)+'<span class="cap"><small>'+c.n+'</small>'+esc(c.name)+'</span></button>'}).join('');
 $('#pkUndo').disabled=!cs.length;$('#pkClear').disabled=!cs.length;$('#pkDone').disabled=!!left;
 let h='';
 if(parsed){
  if(parsed.bad.length)h+='Not recognized: '+parsed.bad.join(', ')+'. ';
  if(parsed.dup.length)h+='Each card appears once, so the repeat of '+[...new Set(parsed.dup)].map(n=>CARDS[n].name).join(', ')+' was skipped. ';
  if(parsed.extra.length)h+='This spread takes '+N+' cards, so '+parsed.extra.map(n=>CARDS[n].name).join(', ')+' was left out. '}
 $('#pkStatus').textContent=h+(left?left+' left to pick.':'Ready.')}
const syncPickText=()=>{draft.text=draft.cards.map(n=>CARDS[n].name).join(', ');const t=$('#cardText');if(t)t.value=draft.text};

/* ---------- reading screen ---------- */
function spotHTML(r,a,i,up,hid){
 const c=a.cs[i],isSig=a.sigs.some(s=>s.idx===i);
 return '<div class="spot'+(isSig?' sig':'')+(hid?' hid':'')+'" style="--i:'+i+'"><div class="c3d"><div class="flip'+(up?' up':'')+'"><div class="face">'+cardImg(c.n,true)+'</div><div class="face bf">'+backImg()+'</div></div></div>'+
  '<span class="pl">'+esc(a.pos[i])+'</span><span class="pn">'+esc(c.name)+'</span></div>'}
function readingHTML(r,ctx){
 const a=analyze(r),sp=a.sp,anim=ctx.anim;
 const entry=ctx.entry,bk=entry?books.find(b=>b.id===entry.bookId):null;
 const pl=p=>'<li><b>'+esc(a.cs[p.a].name)+' + '+esc(a.cs[p.b].name)+'</b><span class="tag">'+(p.written?'written combination':'subject and describer')+'</span><br>'+esc(p.text)+'</li>';
 let actions;
 if(bk)actions='<div class="savedline">'+svg('check')+'Saved in '+esc(bk.title)+'<button type="button" class="btn sm soft" data-act="toEntry" data-v="'+entry.id+'">Open in journal</button><button type="button" class="btn sm" data-act="copyClaude" data-v="'+r.id+'">'+svg('copy')+'Copy for Claude</button></div>';
 else actions='<div class="actions"><button type="button" class="btn" data-act="saveSheet">'+svg('save')+'Save to journal</button><button type="button" class="btn gold" data-act="copyClaude" data-v="'+r.id+'">'+svg('copy')+'Copy for Claude</button></div>';
 const again=ctx.isCurrent?'<div class="actions"><button type="button" class="btn sm soft" data-act="again">'+svg('shuffle')+'Another '+esc(sp.menu.toLowerCase())+' reading</button><button type="button" class="btn sm soft" data-act="nav" data-v="spreads">'+svg('books')+'Pick a different spread</button></div>':'';
 return '<div class="stack">'+
  '<section class="paper swirl rhead"><p class="eyebrow">'+esc(spreadName(r.spreadId))+'</p><p class="q">'+esc(r.question||'No question written')+'</p>'+
   '<div class="meta"><span>'+esc(fmtDate(r.createdAt))+'</span><span>'+esc(tname(r.topic))+'</span><span>'+(r.questionType==='yesno'?'Yes or no':'Open question')+'</span>'+(sigLine(r)!=='None'?'<span>Significator: '+esc(sigLine(r))+'</span>':'')+'</div></section>'+
  '<section class="dealwrap" id="dealwrap" aria-label="The cards in their positions"><div class="board '+sp.kind+'" style="--n:'+sp.n+';--cols:'+(sp.cols||3)+'">'+a.cs.map((c,i)=>spotHTML(r,a,i,!anim,anim==='deal')).join('')+'</div>'+
   (anim==='deal'?'<div class="deckpile" hidden><span class="h1x">'+backImg()+'</span><span class="h2x">'+backImg()+'</span><span>'+backImg()+'</span></div>':'')+'</section>'+
  (anim?'<div class="dealbar" id="dealbar"><span class="mut" id="dealmsg"></span><button type="button" class="btn sm soft" data-act="skipdeal">Skip</button></div>':'')+
  '<div class="after stack'+(anim?' wait':'')+'" id="after">'+actions+again+
   '<section class="paper"><div class="secttl">'+svg('cards')+'<h2>Card by card</h2></div><ul class="cbc">'+a.cs.map((c,i)=>
    '<li><div>'+cardImg(c.n)+'</div><div><span class="pl">'+(i+1)+'. '+esc(a.pos[i])+'</span><h3>'+esc(c.name)+'</h3><p>'+esc(cap(sent(a.cx(c))))+'</p>'+
    '<p class="fr">French school: '+esc(lead(frText(c,a.topic)))+'</p>'+(notes[c.n]?'<p class="fr">Your note: '+esc(notes[c.n])+'</p>':'')+'</div></li>').join('')+'</ul></section>'+
   '<section class="paper"><div class="secttl">'+svg('swirl')+'<h2>Neighbors</h2></div><p class="hint" style="margin-bottom:12px">Cards side by side read as one idea. The first card is the subject and the second describes it.</p><ul class="pairs">'+a.pairs.map(pl).join('')+'</ul></section>'+
   '<section class="paper"><div class="secttl">'+svg('rings')+'<h2>Mirrors</h2></div><p class="hint" style="margin-bottom:12px">Cards opposite each other around the center speak to each other.</p><ul class="pairs">'+a.mirrors.map(pl).join('')+'</ul></section>'+
   (a.sigs.length?'<section class="paper"><div class="secttl">'+svg('star')+'<h2>Significators</h2></div><div class="stack" style="gap:8px">'+a.sigs.map(s=>'<p>'+esc(s.text)+'</p>').join('')+'</div></section>':'')+
  '</div></div>'}
function viewReading(){
 renderChrome('spreads','Your reading');
 if(!current){
  $('#view').innerHTML='<section class="paper empty">'+svg('cards')+'<h2>No reading open</h2><p class="hint" style="margin:8px 0 18px">Pick a spread from the shelf to start one.</p><button type="button" class="btn" data-act="nav" data-v="spreads">'+svg('books')+'Go to the shelf</button></section>';return}
 const entry=current.entryId?entries.find(e=>e.id===current.entryId):null;
 if(current.entryId&&!entry){current.entryId=null;saveCur()}
 const anim=state.anim;state.anim=null;
 $('#view').innerHTML=readingHTML(current.reading,{anim,entry,isCurrent:true});
 if(anim)runDeal(anim,current.reading)}
function viewSaved(id){
 renderChrome('journal','Saved reading');
 const r=readings.find(x=>x.id===id),entry=r&&entries.find(e=>e.readingId===id);
 if(!r){$('#view').innerHTML='<section class="paper empty"><h2>That reading is gone</h2><p class="hint" style="margin:8px 0 18px">It may have been deleted.</p><button type="button" class="btn" data-act="nav" data-v="journal">'+svg('journal')+'Go to the journal</button></section>';return}
 $('#view').innerHTML='<div class="row" style="margin-bottom:16px">'+(entry?'<button type="button" class="btn sm soft" data-act="toEntry" data-v="'+entry.id+'">'+svg('back')+'Back to the book</button>':'')+'</div>'+readingHTML(r,{anim:null,entry,isCurrent:false})}

/* ---------- shuffle and deal ----------
   The deal follows the Card Deal component on 21st.dev: each card rises from a lower corner, turned nearly edge on,
   and untwists into its place as the next one starts, while a soft light behind the spread grows with every card. */
let dealToken=0,skipDeal=null;
async function runDeal(mode,r){
 const wrap=$('#dealwrap');if(!wrap)return;
 const spots=[...wrap.querySelectorAll('.spot')],flips=spots.map(s=>s.querySelector('.flip')),n=spots.length;
 const sp=SPREADS[r.spreadId],cols=sp.kind==='box'?sp.cols:n;
 const my=++dealToken;
 const msg=t=>{const m=$('#dealmsg');if(m)m.textContent=t};
 const finish=()=>{
  if(my!==dealToken)return;dealToken++;skipDeal=null;
  spots.forEach(s=>{s.classList.remove('hid');s.querySelector('.c3d').getAnimations().forEach(x=>x.cancel())});
  flips.forEach(f=>f.classList.add('up'));wrap.style.setProperty('--form',1);
  const dp=wrap.querySelector('.deckpile');if(dp)dp.hidden=true;
  const af=$('#after');if(af)af.classList.remove('wait');const bar=$('#dealbar');if(bar)bar.hidden=true};
 skipDeal=finish;
 if(reduced()){finish();return}
 if(mode==='reveal'){
  msg('Turning them over');
  for(let i=0;i<n;i++){await wait(i?200:350);if(my!==dealToken)return;flips[i].classList.add('up')}
  await wait(650);finish();return}
 spots.forEach(s=>s.classList.add('hid'));wrap.style.setProperty('--form',0);
 const dp=wrap.querySelector('.deckpile');dp.hidden=false;msg('Shuffling');
 const [h1,h2]=[dp.querySelector('.h1x'),dp.querySelector('.h2x')];
 for(let k=0;k<2;k++){
  const o={duration:420,easing:'cubic-bezier(.4,0,.2,1)'};
  h1.animate([{transform:'none'},{transform:'translate(-46px,-6px) rotate(-12deg)'},{transform:'none'}],o);
  await h2.animate([{transform:'none'},{transform:'translate(46px,-10px) rotate(12deg)'},{transform:'none'}],o).finished.catch(()=>{});
  if(my!==dealToken)return}
 msg('Dealing');
 const dr=dp.getBoundingClientRect(),dc={x:dr.left+dr.width/2,y:dr.top+dr.height/2};
 const STEP=n>7?120:170,FLY=820;let landed=0;
 spots.forEach((s,i)=>{
  const c=s.querySelector('.c3d'),rc=c.getBoundingClientRect();
  const dx=dc.x-(rc.left+rc.width/2),dy=dc.y-(rc.top+rc.height/2),side=(i%cols)<cols/2?-1:1;
  setTimeout(()=>{
   if(my!==dealToken)return;
   s.classList.remove('hid');if(i===n-1)dp.hidden=true;
   const an=c.animate([
    {transform:'translate3d('+dx+'px,'+dy+'px,0) rotateX(28deg) rotateY('+(-side*62)+'deg) rotateZ('+(-side*40)+'deg) scale(.82)'},
    {offset:.55,transform:'translate3d('+(dx*.22)+'px,'+(dy*.22-18)+'px,110px) rotateX(9deg) rotateY('+(-side*18)+'deg) rotateZ('+(-side*10)+'deg) scale(1.03)'},
    {transform:'none'}],{duration:FLY,easing:'cubic-bezier(.22,1,.36,1)'});
   an.onfinish=()=>{if(my!==dealToken)return;flips[i].classList.add('up');landed++;wrap.style.setProperty('--form',String(landed/n))}},i*STEP)});
 await wait((n-1)*STEP+FLY+700);
 finish()}

/* ---------- saving to the journal ---------- */
function saveSheet(){
 const list=books.map(b=>'<button type="button" data-act="saveTo" data-v="'+b.id+'"><span class="sw" style="--c:'+b.color+'"></span>'+esc(b.title)+'<small>'+entries.filter(e=>e.bookId===b.id).length+'</small></button>').join('');
 openSheet('<h2 id="sheetTitle">Save to journal</h2><p class="hint">Choose a book. You can move the entry to another book later.</p>'+
  (list?'<div class="booklist">'+list+'</div>':'<p class="hint" style="margin:14px 0">You have no books yet. Start one below.</p>')+
  '<label class="lab" for="nbName">Or start a new book</label><div class="row"><input type="text" id="nbName" placeholder="Career, or a person\'s name" style="flex:1;min-width:180px"><button type="button" class="btn sm" data-act="saveNew">'+svg('plus')+'Create and save</button></div>')}
function saveToBook(bookId){
 if(!current)return;const r=current.reading;
 if(!readings.some(x=>x.id===r.id))readings.push(r);
 const e={id:uid(),readingId:r.id,bookId,notes:[],result:'',createdAt:Date.now(),updatedAt:Date.now()};
 entries.push(e);current.entryId=e.id;saveAll();saveCur();closeSheet();
 toast('Saved in '+books.find(b=>b.id===bookId).title);render()}

/* ---------- journal library ---------- */
function bookItems(){
 return books.map(b=>{const c=entries.filter(e=>e.bookId===b.id).length;
  return{act:'openBook',id:b.id,c:b.color,h:200+hash(b.id)%70,e:b.emblem||'star',spine:b.title,count:c,title:b.title,sub:c+(c===1?' entry':' entries'),label:b.title+', '+c+(c===1?' entry':' entries')}})
  .concat([{act:'newBook',id:'new',c:'transparent',h:210,e:'plus',spine:'New book',count:'',title:'New book',sub:'',label:'Start a new book',cls:'newbk'}])}
function viewJournal(){
 renderChrome('journal','Journal');
 $('#view').innerHTML='<div class="stack"><div><p class="eyebrow">Journal</p><h1>Your library</h1>'+FLOURISH+
  '<p class="hint">Each book holds readings on one topic or one person. Everything stays on this device, with no account.</p></div>'+
  shelfHTML(bookItems())+
  (books.length?'':'<section class="paper empty">'+svg('journal')+'<h2>No books yet</h2><p class="hint" style="margin-top:8px">Save a reading from the reading screen, or tap New book on the shelf.</p></section>')+
  '<div class="row"><button type="button" class="btn soft" data-act="newBook">'+svg('plus')+'New book</button>'+(books.length?'<button type="button" class="btn soft" data-act="exportAll">'+svg('out')+'Export library</button>':'')+'</div>'+
  '<section class="paper"><h2>Restore from a backup</h2><p class="hint" style="margin:6px 0 12px">Paste a library export from this app, or a backup from the earlier version. Entries you already have are skipped.</p>'+
   '<textarea id="bkIn" rows="4" placeholder="Paste the backup text here"></textarea><div class="row" style="margin-top:12px"><button type="button" class="btn soft" data-act="restore">Restore</button></div></section></div>';
 layoutShelf()}
function bookNameSheet(mode,bk){
 openSheet('<h2 id="sheetTitle">'+(mode==='rename'?'Rename this book':'New book')+'</h2><p class="hint" style="margin-bottom:12px">'+(mode==='rename'?'Give it a new title.':'Name it after a topic or a person.')+'</p>'+
  '<input type="text" id="bookName" maxlength="60" value="'+esc(bk?bk.title:'')+'" placeholder="Career, or a person\'s name">'+
  '<div class="row" style="margin-top:16px"><button type="button" class="btn" data-act="'+(mode==='rename'?'renameDo':'newBookDo')+'"'+(bk?' data-v="'+bk.id+'"':'')+'>'+(mode==='rename'?'Save the title':'Create the book')+'</button><button type="button" class="btn soft" data-act="closeSheet">Cancel</button></div>')}
function exportAll(){
 const d={app:'lenormand-on-the-go',version:2,exportedAt:new Date().toISOString(),books,entries,readings:readings.filter(r=>entries.some(e=>e.readingId===r.id)),cardNotes:notes};
 exportSheet('lenormand-library-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(d,null,1),'application/json')}
function bookMarkdown(bk){
 const list=entries.filter(e=>e.bookId===bk.id).sort((a,b)=>a.createdAt-b.createdAt);
 const L=['# '+bk.title,'','Exported '+fmtDate(Date.now())+' from Lenormand on the Go. '+list.length+(list.length===1?' entry.':' entries.')];
 list.forEach(e=>{const r=readings.find(x=>x.id===e.readingId);if(!r)return;
  L.push('','## '+fmtDate(r.createdAt)+': '+(r.question||'No question written'),'',
   '- Spread: '+spreadName(r.spreadId),'- Topic: '+tname(r.topic),'- Question type: '+(r.questionType==='yesno'?'Yes or no':'Open question'),'- Significator: '+sigLine(r));
  if(e.result)L.push('- How it turned out: '+({yes:'Came true',partly:'Partly',no:'Did not come true'})[e.result]);
  L.push('','Cards:',...r.cards.map((x,i)=>(i+1)+'. '+x.position+': '+CARDS[x.card].name));
  if(e.notes.length)L.push('','Notes:',...e.notes.map(n=>'- '+fmtTime(n.ts)+': '+n.text.replace(/\n+/g,' ')))});
 return L.join('\n')+'\n'}
function restore(){
 let d;try{d=JSON.parse($('#bkIn').value)}catch(e){toast('That does not look like a backup');return}
 let add=0;
 if(d&&Array.isArray(d.books)&&Array.isArray(d.entries)&&Array.isArray(d.readings)){
  const map={};
  d.books.forEach(b=>{if(!b||!b.id||!b.title)return;const have=books.find(x=>x.id===b.id)||books.find(x=>x.title===b.title);
   if(have)map[b.id]=have.id;else{books.push({id:b.id,title:String(b.title),createdAt:b.createdAt||Date.now(),color:b.color||BOOK_COLORS[books.length%9],emblem:b.emblem||BOOK_EMBLEMS[books.length%9]});map[b.id]=b.id}});
  d.readings.forEach(r=>{if(r&&r.id&&SPREADS[r.spreadId]&&Array.isArray(r.cards)&&!readings.some(x=>x.id===r.id))readings.push(r)});
  d.entries.forEach(e=>{if(!e||!e.id||!map[e.bookId]||entries.some(x=>x.id===e.id)||!readings.some(x=>x.id===e.readingId))return;
   entries.push({id:e.id,readingId:e.readingId,bookId:map[e.bookId],notes:Array.isArray(e.notes)?e.notes:[],result:e.result||'',createdAt:e.createdAt||Date.now(),updatedAt:e.updatedAt||Date.now()});add++});
  if(d.cardNotes&&typeof d.cardNotes==='object')Object.assign(notes,d.cardNotes)}
 else if(d&&Array.isArray(d.readings)){add=importV1(d.readings);if(d.notes&&typeof d.notes==='object')Object.assign(notes,d.notes)}
 else{toast('That does not look like a backup');return}
 saveAll();saveNotes();toast('Restored '+add+(add===1?' entry':' entries'));viewJournal()}

/* ---------- a book, opened ---------- */
const bookEntries=id=>entries.filter(e=>e.bookId===id).sort((a,b)=>b.createdAt-a.createdAt);
const wideBook=()=>{try{return matchMedia('(min-width:1100px)').matches}catch(e){return false}};
function contentsHTML(bk,list,sel){
 return '<p class="eyebrow">Contents</p><h2>'+esc(bk.title)+'</h2><p class="hint">'+list.length+(list.length===1?' entry':' entries')+'</p>'+
  (list.length?'<ul class="contents">'+list.map(e=>{const r=readings.find(x=>x.id===e.readingId);if(!r)return '';
   return '<li><button type="button" data-act="entry" data-v="'+e.id+'" class="'+(sel===e.id?'on':'')+'"><span class="d">'+esc(fmtDate(r.createdAt))+' · '+esc(SPREADS[r.spreadId].menu)+'</span>'+
    '<span class="qq">'+esc(r.question||'No question written')+'</span><span class="cc">'+r.cards.map(x=>esc(CARDS[x.card].name)).join(' · ')+'</span></button></li>'}).join('')+'</ul>'
  :'<div class="empty">'+svg('pen')+'<p class="hint">This book is empty. Save a reading to it from the reading screen.</p><button type="button" class="btn sm" data-act="nav" data-v="spreads" style="margin-top:14px">'+svg('books')+'Do a reading</button></div>')}
function entryHTML(bk,list,e){
 const r=readings.find(x=>x.id===e.readingId);if(!r)return '';
 const i=list.indexOf(e),prev=list[i-1],next=list[i+1];
 return '<button type="button" class="btn sm soft only-sm" data-act="contents" style="margin-bottom:14px">'+svg('back')+'Contents</button>'+
  '<p class="eyebrow">'+esc(fmtDate(r.createdAt))+'</p><h2 style="margin-top:4px">'+esc(r.question||'No question written')+'</h2>'+
  '<div class="meta"><span>'+esc(spreadName(r.spreadId))+'</span><span>'+esc(tname(r.topic))+'</span><span>'+(r.questionType==='yesno'?'Yes or no':'Open question')+'</span></div>'+
  '<div class="thumbs">'+r.cards.map(x=>'<figure>'+cardImg(x.card)+'<figcaption>'+esc(x.position)+'</figcaption></figure>').join('')+'</div>'+
  '<div class="row"><button type="button" class="btn sm" data-act="openR" data-v="'+r.id+'">'+svg('cards')+'Open the reading</button><button type="button" class="btn sm gold" data-act="copyClaude" data-v="'+r.id+'">'+svg('copy')+'Copy for Claude</button></div>'+
  '<h3 style="margin:22px 0 8px">How did it turn out?</h3><div class="seg">'+[['','Not yet'],['yes','Came true'],['partly','Partly'],['no','Did not']].map(([v,l])=>'<button type="button" class="chip'+((e.result||'')===v?' on':'')+'" data-act="result" data-v="'+v+'" data-e="'+e.id+'" aria-pressed="'+((e.result||'')===v)+'">'+l+'</button>').join('')+'</div>'+
  '<h3 style="margin:22px 0 4px">Notes</h3>'+(e.notes.length?'<ul class="notes">'+e.notes.map(n=>'<li><time>'+esc(fmtTime(n.ts))+'</time><p>'+esc(n.text)+'</p></li>').join('')+'</ul>':'<p class="hint" style="margin-bottom:10px">No notes yet. Write what happened as it unfolds.</p>')+
  '<label class="sr" for="noteIn">New note</label><textarea id="noteIn" rows="3" placeholder="Write a note. It is saved with the date and time."></textarea>'+
  '<div class="row" style="margin-top:10px"><button type="button" class="btn sm" data-act="addNote" data-e="'+e.id+'">'+svg('pen')+'Save note</button></div>'+
  '<div class="row" style="margin-top:22px"><button type="button" class="btn sm soft" data-act="moveSheet" data-e="'+e.id+'">'+svg('move')+'Move to another book</button><button type="button" class="btn sm danger" data-act="delEntry" data-e="'+e.id+'">'+svg('trash')+'Delete entry</button></div>'+
  '<div class="pnav"><button type="button" class="btn sm soft" data-act="flip" data-v="'+(prev?prev.id:'')+'" data-dir="-1"'+(prev?'':' disabled')+'>'+svg('back')+'Newer</button>'+
  '<button type="button" class="btn sm soft" data-act="flip" data-v="'+(next?next.id:'')+'" data-dir="1"'+(next?'':' disabled')+'>Older'+svg('next')+'</button></div>'}
function viewBook(id){
 const bk=books.find(b=>b.id===id);if(!bk){go('journal');return}
 renderChrome('journal',bk.title);
 const list=bookEntries(id);
 if(state.bookSel&&!list.some(e=>e.id===state.bookSel))state.bookSel=null;
 if(!state.bookSel&&wideBook()&&list.length)state.bookSel=list[0].id;
 const sel=state.bookSel,se=sel&&list.find(e=>e.id===sel);
 const cover=state.openAnim&&!reduced();state.openAnim=false;
 $('#view').innerHTML='<div class="stack"><div class="row"><button type="button" class="btn sm soft" data-act="nav" data-v="journal">'+svg('back')+'Library</button><span class="spacer"></span>'+
  '<button type="button" class="btn sm soft" data-act="renameBook" data-v="'+id+'">'+svg('pen')+'Rename</button><button type="button" class="btn sm soft" data-act="exportBook" data-v="'+id+'">'+svg('out')+'Export</button>'+
  '<button type="button" class="btn sm danger" data-act="delBook" data-v="'+id+'">'+svg('trash')+'Delete book</button></div>'+
  '<div class="tome" style="--c:'+bk.color+'"><div class="pages">'+
   '<div class="page l'+(se?' hidesm':'')+'" id="pgL">'+contentsHTML(bk,list,sel)+'</div>'+
   '<div class="page r'+(se?'':' hidesm')+'" id="pgR">'+(se?entryHTML(bk,list,se):'<div class="empty">'+svg(bk.emblem||'star')+'<p class="hint">Pick an entry from the contents.</p></div>')+'</div></div>'+
   (cover?'<div class="tcover" id="tcover"><div>'+svg(bk.emblem||'star')+'<b>'+esc(bk.title)+'</b></div></div>':'')+'</div></div>';
 state.mountedBook=id;window.scrollTo(0,0);
 if(cover){const c=$('#tcover');requestAnimationFrame(()=>c.classList.add('opening'));setTimeout(()=>{if(c)c.remove()},1050)}}
/* Turning to another page: the page swings on its spine edge, the new content swings back in. */
async function turnPage(fn,dir){
 const el=wideBook()?$('#pgR'):($('#pgR').classList.contains('hidesm')?$('#pgL'):$('#pgR'));
 if(!el||reduced()){fn();return}
 el.style.transformOrigin=dir<0?'100% 50%':'0 50%';
 await el.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(dir<0?90:-90)+'deg)'}],{duration:230,easing:'ease-in'}).finished.catch(()=>{});
 fn();
 const el2=wideBook()?$('#pgR'):($('#pgR').classList.contains('hidesm')?$('#pgL'):$('#pgR'));
 el2.style.transformOrigin=dir<0?'0 50%':'100% 50%';
 el2.animate([{transform:'rotateY('+(dir<0?-90:90)+'deg)'},{transform:'rotateY(0)'}],{duration:280,easing:'ease-out'})}
function showEntry(eid,dir){
 const id=state.mountedBook,bk=books.find(b=>b.id===id);if(!bk)return;
 turnPage(()=>{state.bookSel=eid;const list=bookEntries(id),se=list.find(e=>e.id===eid);
  $('#pgR').innerHTML=se?entryHTML(bk,list,se):'';
  $('#pgL').innerHTML=contentsHTML(bk,list,eid);
  $('#pgL').classList.toggle('hidesm',!!se);$('#pgR').classList.toggle('hidesm',!se);
  const v=$('.tome');if(v&&v.getBoundingClientRect().top<0)v.scrollIntoView({block:'start'})},dir)}
function refreshBook(){const y=window.scrollY;viewBook(state.mountedBook);window.scrollTo(0,y)}
function moveSheet(eid){
 const e=entries.find(x=>x.id===eid);if(!e)return;
 const others=books.filter(b=>b.id!==e.bookId);
 openSheet('<h2 id="sheetTitle">Move to another book</h2>'+(others.length?'<div class="booklist">'+others.map(b=>'<button type="button" data-act="moveTo" data-e="'+eid+'" data-v="'+b.id+'"><span class="sw" style="--c:'+b.color+'"></span>'+esc(b.title)+'<small>'+entries.filter(x=>x.bookId===b.id).length+'</small></button>').join('')+'</div>':'<p class="hint" style="margin:10px 0">There is no other book yet. Start one below.</p>')+
  '<label class="lab" for="nbName">Or move it to a new book</label><div class="row"><input type="text" id="nbName" placeholder="Book title" style="flex:1;min-width:180px"><button type="button" class="btn sm" data-act="moveNew" data-e="'+eid+'">'+svg('plus')+'Create and move</button></div>')}
function removeEntry(eid){
 const e=entries.find(x=>x.id===eid);if(!e)return;
 entries=entries.filter(x=>x.id!==eid);
 if(!entries.some(x=>x.readingId===e.readingId))readings=readings.filter(r=>r.id!==e.readingId);
 if(current&&current.entryId===eid){current.entryId=null;saveCur()}}

/* ---------- cards page ---------- */
let cardQ='';
function cardGrid(){
 const q=norm(cardQ.trim());
 const list=Object.values(CARDS).filter(c=>!q||String(c.n)===q||norm(c.name+' '+c.fr+' '+c.kw).includes(q));
 return list.length?list.map(c=>'<button type="button" class="gcard" data-act="cardOpen" data-v="'+c.n+'">'+cardImg(c.n)+'<span class="cap"><small>'+c.n+'</small>'+esc(c.name)+'</span></button>').join(''):'<p class="hint">No card matches that.</p>'}
function viewCards(){
 renderChrome('cards','Cards');
 $('#view').innerHTML='<div class="stack"><div><p class="eyebrow">The deck</p><h1>All 36 cards</h1>'+FLOURISH+'<p class="hint">Tap a card to see its meaning and the thought behind it.</p></div>'+
  '<div><label class="sr" for="cq">Search the cards</label><input type="text" id="cq" autocomplete="off" placeholder="Search by name, number, French name or keyword" value="'+esc(cardQ)+'"></div>'+
  '<div class="grid36" id="cgrid">'+cardGrid()+'</div></div>'}
function cardSheet(n){
 const c=CARDS[n];if(!c)return;
 const spd=['','Fast, days','Moderate, weeks','Slower, months','Slow, many months or longer'][c.t];
 const combos=Object.entries(PAIRS).filter(([k])=>k.split('-').map(Number).includes(c.n)).sort((x,y)=>x[0].localeCompare(y[0],undefined,{numeric:true}));
 const li=(l,t)=>'<li><b>'+l+':</b> '+esc(sent(t))+'</li>';
 openSheet('<div class="detail"><div class="big">'+cardImg(c.n,true)+'</div><div class="dl">'+
  '<div><p class="eyebrow">Card '+c.n+' · '+esc(c.inset)+'</p><h2 id="sheetTitle">'+esc(c.name)+'</h2><p class="mut">'+esc(c.fr)+'</p>'+
   '<div class="tagrow"><span class="'+(c.v>0?'good':c.v<0?'bad':'')+'">'+esc(c.natureWord)+'</span><span>Timing: '+spd+'</span></div></div>'+
  '<section><h3>Meaning</h3><p>'+esc(c.c.general)+'</p><p class="hint" style="margin-top:6px">Keywords: '+esc(c.kw)+'</p></section>'+
  '<section><h3>The thought behind it</h3><p>'+esc(c.incombo)+'</p><ul style="margin-top:8px"><li><b>As a subject:</b> '+esc(c.asNoun)+'.</li><li><b>As a describer:</b> '+esc(c.asMod)+'.</li><li><b>Core themes:</b> '+esc(c.arch.join(', ').replace(/_/g,' '))+'.</li></ul></section>'+
  '<section><h3>By kind of question</h3><ul>'+li('General',c.lens.general)+li('Love and feelings',c.lens.love)+li('Thoughts and psychology',c.lens.thoughts)+li('Career and money',c.lens.career)+li('Social and group',c.lens.social)+'</ul></section>'+
  '<section><h3>French school notes</h3><ul>'+li('Love',c.c.love)+li('Money',c.c.money)+li('Work',c.c.work)+li('Personal',c.c.personal)+li('Health',c.c.health)+li('As a person',c.person)+(c.frNote?li('French note',c.frNote):'')+'</ul></section>'+
  (combos.length?'<section><h3>Written combinations</h3><ul>'+combos.map(([k,p])=>'<li><b>'+esc(p.a)+' + '+esc(p.b)+':</b> '+esc(p.t)+'</li>').join('')+'</ul></section>':'')+
  '<section><h3>Your note</h3><label class="sr" for="cardNote">Your note for this card</label><textarea id="cardNote" data-card="'+c.n+'" rows="3" placeholder="Optional. It shows up in every reading this card appears in.">'+esc(notes[c.n]||'')+'</textarea></section>'+
 '</div></div>',true)}

/* ---------- events ---------- */
document.addEventListener('click',async e=>{
 if(e.target.id==='sheet'){closeSheet();return}
 if(e.target.id==='scrim'){setNav(false);return}
 if(e.target.closest('#menuBtn')){setNav(!document.body.classList.contains('navopen'));return}
 if(!e.target.closest('#qp'))closeQP();
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const act=b.dataset.act,v=b.dataset.v;
 switch(act){
  case 'nav':go(v);break;
  case 'theme':theme=v;sset('lenormand.theme',theme);applyTheme();$$('#themes button').forEach(x=>{x.classList.toggle('on',x.dataset.v===theme);x.setAttribute('aria-pressed',String(x.dataset.v===theme))});break;
  case 'qp':openQP();break;
  case 'quick':closeQP();startSpread(v);break;
  case 'spread':pullBook(b,()=>startSpread(v));break;
  case 'closeSheet':closeSheet();break;
  case 'sheetYes':closeSheet(true);break;
  case 'topic':draft.topic=v;draft.topicTouched=true;saveDraft();syncChips('topics',v);break;
  case 'qtype':draft.qtype=v;draft.qtypeTouched=true;saveDraft();syncChips('qtypes',v);break;
  case 'sigpick':sigSheet(v);break;
  case 'sigset':draft[b.dataset.w]=v;saveDraft();closeSheet();viewAsk(draft.spread);break;
  case 'drawme':drawForMe();break;
  case 'drewown':draft.cards=[];draft.text='';saveDraft();go('pick');break;
  case 'pk':{const n=+v,N=SPREADS[draft.spread].n;if(!draft.cards.includes(n)&&draft.cards.length<N){draft.cards.push(n);syncPickText();saveDraft();refreshPick(null)}break}
  case 'pkUndo':draft.cards.pop();syncPickText();saveDraft();refreshPick(null);break;
  case 'pkClear':draft.cards=[];syncPickText();saveDraft();refreshPick(null);break;
  case 'pkDone':if(draft.cards.length===SPREADS[draft.spread].n){current={reading:newReading(draft.cards,'manual'),entryId:null};saveCur();state.anim='reveal';go('reading')}break;
  case 'skipdeal':if(skipDeal)skipDeal();break;
  case 'again':startSpread(current.reading.spreadId);break;
  case 'copyClaude':{const r=(current&&current.reading.id===v)?current.reading:readings.find(x=>x.id===v);if(r)copyText(claudeText(r),'the reading for Claude');break}
  case 'saveSheet':saveSheet();break;
  case 'saveTo':saveToBook(v);break;
  case 'saveNew':{const t=$('#nbName').value.trim();if(!t){toast('Give the new book a title');$('#nbName').focus();break}const bk=books.find(x=>x.title===t)||newBook(t);saveToBook(bk.id);break}
  case 'toEntry':{const en=entries.find(x=>x.id===v);if(en){state.bookSel=en.id;go('book/'+en.bookId)}break}
  case 'openBook':pullBook(b,()=>{state.openAnim=true;state.bookSel=null;go('book/'+v)});break;
  case 'newBook':bookNameSheet('new');break;
  case 'newBookDo':{const t=$('#bookName').value.trim();if(!t){toast('Give the book a title');break}if(books.some(x=>x.title===t)){toast('You already have a book with that title');break}newBook(t);saveAll();closeSheet();viewJournal();toast('Started '+t);break}
  case 'renameBook':bookNameSheet('rename',books.find(x=>x.id===v));break;
  case 'renameDo':{const bk=books.find(x=>x.id===v),t=$('#bookName').value.trim();if(!bk||!t)break;bk.title=t;saveAll();closeSheet();refreshBook();break}
  case 'exportAll':exportAll();break;
  case 'exportBook':{const bk=books.find(x=>x.id===v);if(bk)exportSheet(slug(bk.title)+'.md',bookMarkdown(bk),'text/markdown');break}
  case 'expDownload':if(state.exp)downloadFile(state.exp.name,state.exp.text,state.exp.type);break;
  case 'expCopy':if(state.exp)copyText(state.exp.text,state.exp.name);break;
  case 'restore':restore();break;
  case 'delBook':{const bk=books.find(x=>x.id===v);if(!bk)break;const c=entries.filter(x=>x.bookId===v).length;
   const ok=await confirmBox('Delete '+bk.title+'?',c?'This deletes the book and its '+c+(c===1?' entry':' entries')+' forever. There is no undo.':'This deletes the book forever. There is no undo.','Delete forever');
   if(ok){entries.filter(x=>x.bookId===v).map(x=>x.id).forEach(removeEntry);books=books.filter(x=>x.id!==v);saveAll();toast('Deleted '+bk.title);go('journal')}break}
  case 'entry':showEntry(v,1);break;
  case 'flip':if(v)showEntry(v,+b.dataset.dir);break;
  case 'contents':turnPage(()=>{$('#pgL').classList.remove('hidesm');$('#pgR').classList.add('hidesm')},-1);break;
  case 'openR':go('r/'+v);break;
  case 'result':{const en=entries.find(x=>x.id===b.dataset.e);if(en){en.result=v;en.updatedAt=Date.now();saveAll();$$('.seg .chip').forEach(x=>{const on=x.dataset.v===v;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))})}break}
  case 'addNote':{const en=entries.find(x=>x.id===b.dataset.e),t=$('#noteIn').value.trim();if(!en)break;if(!t){toast('Write something first');$('#noteIn').focus();break}
   en.notes.push({ts:Date.now(),text:t});en.updatedAt=Date.now();saveAll();refreshBook();toast('Note saved');break}
  case 'moveSheet':moveSheet(b.dataset.e);break;
  case 'moveTo':case 'moveNew':{const en=entries.find(x=>x.id===b.dataset.e);if(!en)break;let bk;
   if(act==='moveNew'){const t=$('#nbName').value.trim();if(!t){toast('Give the new book a title');break}bk=books.find(x=>x.title===t)||newBook(t)}else bk=books.find(x=>x.id===v);
   if(!bk)break;en.bookId=bk.id;en.updatedAt=Date.now();saveAll();closeSheet();state.bookSel=null;toast('Moved to '+bk.title);refreshBook();break}
  case 'delEntry':{const en=entries.find(x=>x.id===b.dataset.e);if(!en)break;
   const ok=await confirmBox('Delete this entry?','The reading and all of its notes are deleted forever. There is no undo.','Delete forever');
   if(ok){removeEntry(en.id);saveAll();state.bookSel=null;toast('Entry deleted');refreshBook()}break}
  case 'cardOpen':cardSheet(+v);break;
 }});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='q'){draft.question=t.value;
  if(!draft.topicTouched){draft.topic=detectTopic(t.value);syncChips('topics',draft.topic)}
  if(!draft.qtypeTouched){draft.qtype=looksYesNo(t.value)?'yesno':'open';syncChips('qtypes',draft.qtype)}
  saveDraft()}
 else if(t.id==='cardText'){const p=parseCards(t.value,SPREADS[draft.spread].n);draft.text=t.value;draft.cards=p.nums;saveDraft();refreshPick(p)}
 else if(t.id==='cq'){cardQ=t.value;$('#cgrid').innerHTML=cardGrid()}
 else if(t.id==='cardNote'){const n=t.dataset.card;if(t.value.trim())notes[n]=t.value.trim();else delete notes[n];saveNotes()}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('#sheet').hidden){closeSheet();return}if($('.qp-menu')){closeQP();$('#qpBtn').focus();return}if(document.body.classList.contains('navopen')){setNav(false);$('#menuBtn').focus();return}}
 const bk=e.target.closest&&e.target.closest('.bk');
 if(bk&&/^Arrow(Left|Right|Up|Down)$/.test(e.key)){const all=[...bk.closest('[data-shelf]').querySelectorAll('.bk')],i=all.indexOf(bk),j=i+(/Left|Up/.test(e.key)?-1:1);if(all[j]){all[j].focus();e.preventDefault()}}
 const m=e.target.closest&&e.target.closest('.qp-menu');
 if(m&&/^Arrow(Up|Down)$/.test(e.key)){const all=[...m.querySelectorAll('button')],i=all.indexOf(e.target),j=(i+(e.key==='ArrowUp'?-1:1)+all.length)%all.length;all[j].focus();e.preventDefault()}});

/* ---------- theme and start ---------- */
function applyTheme(){const r=document.documentElement;if(theme==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',theme)}
applyTheme();
render();
})();
