/* Commute Quest core: helpers, saved data and its upgrades, XP and streaks, the Library records, the question
   screens with tips, explanations and voice, the ride plan, and celebrations. Plain JavaScript, no build step. */
'use strict';
/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuffle(a).slice(0,n);
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function today(){const x=new Date();if(x.getHours()<3)x.setDate(x.getDate()-1);return ymd(x)}
function parse(s){const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)}
function addDays(s,n){return new Date(parse(s)+n*864e5).toISOString().slice(0,10)}
function dow(s){return new Date(parse(s)).getUTCDay()}
function diff(a,b){return Math.round((parse(b)-parse(a))/864e5)}
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function dlabel(d){const x=new Date(parse(d));return DOW[x.getUTCDay()]+' '+x.getUTCDate()+' '+MON[x.getUTCMonth()]}
function relDay(d){const t=today();return d===t?'Today':d===addDays(t,-1)?'Yesterday':dlabel(d)}
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const online=()=>navigator.onLine!==false;
/* Text that may mix English and Persian: Persian runs are shown right to left in the Persian font (NFR-13). */
const FARE=/[؀-ۿﭐ-﷿ﹰ-ﻼ](?:[؀-ۿﭐ-﷿ﹰ-ﻼ‌\s،؛؟]*[؀-ۿﭐ-﷿ﹰ-ﻼ])?/g;
function mixed(s){s=String(s==null?'':s);let out='',last=0,m;FARE.lastIndex=0;
  while((m=FARE.exec(s))){out+=esc(s.slice(last,m.index))+'<span class="fa" lang="fa" dir="rtl">'+esc(m[0])+'</span>';last=m.index+m[0].length}
  return out+esc(s.slice(last))}
/* The same for tips and explanations, where a whole Persian sentence gets a line of its own, right-aligned. */
function mixedBlock(s){return mixed(s).replace(/<span class="fa"( lang="fa" dir="rtl">[^<]{14,})<\/span>([.!?؟:]?)[ ]?/g,'<span class="fa blk"$1$2</span>')}

/* ================= icons (FR-2.22, FR-2.23): the 3D set lives in icons/3d and is part of the offline files ================= */
const IC=n=>'icons/3d/'+n+'.svg';
const ico=(n,s=30)=>`<img src="${IC(n)}" alt="" width="${s}" height="${s}">`;
const TICON={fa:'persian',poet:'poetry',music:'music',people:'people',sport:'sport',tech:'tech',arch:'architect',know:'knowledge',week:'people',claude:'quiz',mine:'deck',mem:'memory',calm:'breathing',social:'talk'};
const line=(w,vb,p,extra='')=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
const GL={
  check:`<svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="#C8FF3E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5l2.5 2.5L10 3.5"/></svg>`,
  cross:`<svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="#FF8F73" stroke-width="2" stroke-linecap="round"><path d="M3 3l6 6M9 3L3 9"/></svg>`,
  checkBig:`<svg width="22" height="22" viewBox="0 0 12 12" fill="none" stroke="#0A0E14" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5l2.5 2.5L10 3.5"/></svg>`,
  crossBig:`<svg width="20" height="20" viewBox="0 0 12 12" fill="none" stroke="#0A0E14" stroke-width="2" stroke-linecap="round"><path d="M3 3l6 6M9 3L3 9"/></svg>`,
  arrow:line(20,20,'<path d="M4 10h12M11 5l5 5-5 5"/>','stroke-width="2.4"'),
  back:line(18,20,'<path d="M16 10H4M9 5l-5 5 5 5"/>','stroke-width="2.4"'),
  close:line(16,16,'<path d="M3 3l10 10M13 3L3 13"/>','stroke-width="2.2"'),
  speaker:line(22,22,'<path d="M3 8.5h3l4.5-4v13l-4.5-4H3z"/><path d="M14 8a4.2 4.2 0 0 1 0 6M16.5 5.5a7.8 7.8 0 0 1 0 11"/>','stroke-width="2"'),
  search:`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#A3AEBD" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="5.5"/><path d="M12.5 12.5L16 16"/></svg>`,
  down:`<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#C8FF3E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6l5 5 5-5"/></svg>`,
  up:`<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#C8FF3E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l5-5 5 5"/></svg>`,
  play:`<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="#C8FF3E"><path d="M2.5 1.5l8 4.5-8 4.5z"/></svg>`,
  star:`<svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>`
};

/* ================= questions: built-in items with their tip and both explanations (FR-1.17) ================= */
const ITEMS=[];const BYID={};
for(const t in QD)QD[t].forEach((r,i)=>{const id=t+i,e=(typeof EX!=='undefined'&&EX[id])||[];const it={id,t,q:r[0],a:r[1],o:r[2],x:r[3],tip:e[0]||'',more:e[1]||''};ITEMS.push(it);BYID[id]=it});
function wordItem(i,rev){const w=W[i],n=(typeof WX!=='undefined'&&WX[i])||null;const others=pick(W.filter((_,k)=>k!==i),3);
  const x=n?`${w[0]} (${n[0]}) means ${w[1]}.`:'';const more=n?`${n[3]} Example: ${n[1]} ${n[2]}`:'';const key=w[0].replace(/ کردن$/,'');
  return rev?{id:'wr'+i,t:'fa',wi:i,q:`How do you say “${w[1]}” in Persian?`,a:w[0],o:others.map(y=>y[0]),optfa:true,x,more,tip:n?'It fills the gap: '+n[1].split(key).join('…'):''}
            :{id:'w'+i,t:'fa',wi:i,q:'What does this mean?',qfa:w[0],a:w[1],o:others.map(y=>y[1]),x,more,tip:n?'In a sentence: '+n[1]:''}}
function coupletItems(i){const c=C[i];const oth=pick(C.filter((_,k)=>k!==i),3);const poets=pick([...new Set(C.map(x=>x[0]))].filter(p=>p!==c[0]),3);
  const faOf=p=>(C.find(x=>x[0]===p)||[])[1]||'';const P0=(typeof PX!=='undefined'&&PX[c[0]])||[];
  return[{id:'c'+i,t:'poet',q:'Finish the couplet',qfa:c[2],a:c[3],o:oth.map(x=>x[3]),optfa:true,x:c[4],tip:'The whole couplet means: '+c[4],more:P0[1]||''},
         {id:'cp'+i,t:'poet',q:'Who wrote it?',qfa:c[2]+' / '+c[3],a:c[0]+' · '+c[1],o:poets.map(p=>p+' · '+faOf(p)),x:c[4],tip:P0[0]||'',more:P0[1]||''}]}
/* Every question has a tip. One that came without a tip gets a fallback that rules out a wrong option; a tip never contains the answer (US-1.4). */
function tipFor(it){return it.tip||('It is not “'+it.o[0]+'”.')}
function itemById(id){if(BYID[id])return BYID[id];let m;
  if((m=/^w(r?)(\d+)$/.exec(id))&&W[+m[2]])return wordItem(+m[2],!!m[1]);
  if((m=/^c(p?)(\d+)$/.exec(id))&&C[+m[2]])return coupletItems(+m[2])[m[1]?1:0];
  if(AIQ.has(id))return AIQ.get(id);if(typeof FEED!=='undefined'&&FEED.has(id))return FEED.get(id);const r=LIB.get(id);
  if(r&&r.q&&r.a&&Array.isArray(r.o)&&r.o.length>=3)return{id,t:r.t,q:r.q,qfa:r.qfa||'',a:r.a,o:r.o,optfa:!!r.optfa,x:r.x||'',tip:r.tip||'',more:r.more||'',src:r.src,lvl:r.lvl||0,read:r.read||[]};
  return null}

/* ================= saved data: several people on one phone ================= */
/* Storage names never change: cq.device (people on this phone) and cq.p.<id> (one person). DATA counts changes to the
   stored format: 1 = version 1.0.0, 2 = version 2.0.0. An upgrade step may only add fields with default values (FR-1.28). */
const DATA=2;
const DKEY='cq.device';const pkey=id=>'cq.p.'+id;
function readLS(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function writeLS(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
let D=Object.assign({profiles:[],last:null,welcomed:false,relayPass:''},readLS(DKEY)||{});
function saveDevice(){writeLS(DKEY,D)}
const ALLTOPICS=['fa','poet','music','people','sport','tech','arch','know'];
const COLORS=['#6fb8ff','#4fb3a0','#e9c46a','#f09bb8','#e07a5f','#c4a2f0','#a8d672','#f4a261'];
const defVoice=()=>({on:true,en:'',fa:'',rate:1,read:{q:true,o:false,a:true,x:true},auto:false});
function blank(id){return{v:DATA,ver:VERSION,id:id||'',name:'',color:COLORS[0],topics:ALLTOPICS.slice(),start:today(),updated:0,xp:{},days:{},deck:{},seen:{},best:{span:0,corsi:0,pairs:0,match:0,combo:0},badges:{},freezes:0,frozen:{},freezeAt:0,talk:[],heads:[],fresh:[],len:20,rest:true,stats:{ans:0,ok:0,okT:{},rides:0,breath:0,perfect:0,heads:0},span:5,corsiL:3,bestStreak:0,goal:150,
  voice:defVoice(),flag:{},tour:DATA,lib:DATA,
  lvl:{},lvlTop:{},access:'',news:'2.1',bestRide:0}}   /* 2.1: a level per topic, the Dig deeper access code, the What's new marker. Format stays 2 (NFR-29). */
function norm(o,id){const b=blank(id);const had=!!o&&typeof o==='object';const from=had?(o.v||1):DATA;const src=had?o:{};const s=Object.assign(b,src);
  s.stats=Object.assign(blank().stats,src.stats);s.best=Object.assign(blank().best,src.best);
  const ov=src.voice||{};s.voice=Object.assign(defVoice(),ov);s.voice.read=Object.assign(defVoice().read,ov.read||{});
  s.flag=Object.assign({},src.flag);s.lvl=Object.assign({},src.lvl);s.lvlTop=Object.assign({},src.lvlTop);if(had&&src.news==null)s.news='';s.id=id;if(!Array.isArray(s.topics)||!s.topics.length)s.topics=ALLTOPICS.slice();
  s.v=from;if(from<DATA){s.tour=from;s.lib=from}   /* older data: show the What's new tour and build the Library once */
  return s}
const UPGRADES={
  /* 2 (version 2.0.0): adds voice settings, flagged questions, the tour marker and the Library marker. norm() has
     already filled them with default values. Nothing stored by 1.0.0 is changed, renamed or removed. */
  2:s=>s};
function upgrade(s){for(let v=(s.v||1)+1;v<=DATA;v++)if(UPGRADES[v])UPGRADES[v](s);s.v=DATA;s.ver=VERSION;return s}
let S=null;
function day(d=today()){return S.days[d]||(S.days[d]={xp:0,rides:{am:{},pm:{}},done:{am:false,pm:false},learned:[],c:{},q:{}})}
let saveWarned=false;
function save(){if(!S)return;checkBadges();checkStreak();S.updated=Date.now();
  if(!writeLS(pkey(S.id),S)&&!saveWarned){saveWarned=true;toast('This phone’s storage is full. Save a backup in Me.',{act:'backup',label:'Back up'})}
  const m=D.profiles.find(p=>p.id===S.id);if(m&&(m.name!==S.name||m.color!==S.color)){m.name=S.name;m.color=S.color;saveDevice()}}
const on=t=>!!S&&S.topics.includes(t==='week'?'people':t);
const onTopics=list=>{const l=list.filter(on);return l.length?l:S.topics.map(t=>t).concat(S.topics.includes('people')?['week']:[])};
const firstName=()=>String(S&&S.name||'').trim().split(/\s+/)[0]||'';

/* ================= the question store in memory: Library records, AI questions and quests of the open profile ================= */
const LIB=new Map(),AIQ=new Map();let QUESTS=[];let storeReady=false;
async function loadStore(pid){LIB.clear();AIQ.clear();QUESTS=[];storeReady=false;
  const [lib,qs,quests]=await Promise.all([Store.byPid('lib',pid),Store.byPid('q',pid),Store.byPid('quest',pid)]);
  if(!S||S.id!==pid)return;for(const r of lib)LIB.set(r.id,r);for(const q of qs)AIQ.set(q.id,q);QUESTS=quests.sort((a,b)=>a.got-b.got);storeReady=true}
/* FR-1.21: every answer is recorded with its date, its result and whether a tip was used. */
function libRecord(it,ok,ans,tip){const d=today();let r=LIB.get(it.id);const ai=it.src==='ai';
  if(!r){r={k:S.id+'|'+it.id,pid:S.id,id:it.id,t:it.t,src:ai?'ai':(BYID[it.id]||/^(w|wr|c|cp)\d+$/.test(it.id))?'in':'old',n:0,okn:0,first:d,at:[]};LIB.set(it.id,r)}
  Object.assign(r,{q:it.q,qfa:it.qfa||'',a:it.a,optfa:!!it.optfa,o:it.o.slice(0,3)});
  if(r.src!=='in'){Object.assign(r,{x:it.x||'',tip:it.tip||'',more:it.more||''});if(it.lvl)r.lvl=it.lvl;if(it.read&&it.read.length)r.read=it.read;if(it.feed)r.feed=1}
  r.n++;if(ok)r.okn++;r.last=d;r.lastOk=!!ok;r.lastAns=ans;r.tipLast=!!tip;r.at.push([d,ok?1:0,tip?1:0]);if(r.at.length>60)r.at=r.at.slice(-60);
  Store.put('lib',r).catch(()=>storeTrouble());return r}
let storeWarned=false;
function storeTrouble(){if(storeWarned)return;storeWarned=true;toast('This phone’s storage is nearly full. Save a backup in Me.',{act:'backup',label:'Back up'})}
const answered=id=>{const r=LIB.get(id);return !!r&&r.n>0};
/* FR-1.29: builds the Library from what 1.0.0 stored: how often each question was answered (seen), the questions missed
   (deck) and the questions first answered correctly each day (learned). It runs once per person and is safe to repeat:
   a record that already exists is left alone. */
function buildLibrary(){const learned={};for(const d of Object.keys(S.days).sort()){for(const l of (S.days[d].learned||[]))if(l&&l.id&&!learned[l.id])learned[l.id]=Object.assign({d},l)}
  const ops=[];
  for(const id of Object.keys(S.seen)){if(LIB.has(id))continue;const L=learned[id],dk=S.deck[id];let it=null;
    if(BYID[id])it=BYID[id];else{const m=/^(wr?|cp?)(\d+)$/.exec(id);if(m&&((m[1][0]==='w'&&W[+m[2]])||(m[1][0]==='c'&&C[+m[2]])))it=itemById(id)}
    let r=null;
    if(it)r={src:'in',t:it.t,q:it.q,qfa:it.qfa||'',a:it.a,optfa:!!it.optfa,o:it.o.slice(0,3)};
    else if(L&&L.q&&L.a)r={src:'old',t:L.t||'know',q:L.q,qfa:L.qfa||'',a:L.a,optfa:!!L.optfa,o:(L.o||[]).slice(0,3),x:L.x||'',tip:'',more:''};
    else if(dk&&/^(cl|hl)/.test(id)&&dk.b)r={src:'old',t:dk.t||'know',q:dk.f||'',qfa:dk.ffa||'',a:dk.b,optfa:!!dk.bfa,o:[],x:dk.x||'',tip:'',more:''};
    if(!r)continue;   /* puzzles such as anagrams and estimates are not quiz questions */
    Object.assign(r,{k:S.id+'|'+id,pid:S.id,id,n:S.seen[id]||1,okn:L?1:0,first:L?L.d:'',last:L?L.d:'',lastOk:L?true:(dk&&r.t!=='fa'?false:null),lastAns:'',old:true,at:L?[[L.d,1,0]]:[]});
    LIB.set(id,r);ops.push(['lib','put',r])}
  S.lib=DATA;return Store.batch(ops).catch(()=>storeTrouble())}

/* ================= XP, levels, streak ================= */
const RANKS=[[1,'Passenger'],[3,'Regular'],[5,'Commuter'],[8,'Navigator'],[12,'Conductor'],[16,'Pathfinder'],[20,'Scholar'],[25,'Sage of Shiraz'],[30,'Polymath'],[40,'Legend of the Line']];
function lvl(v,base){const n=Math.floor((Math.sqrt(1+8*v/base)-1)/2)+1;const lo=base*(n-1)*n/2,hi=base*n*(n+1)/2;return{n,pct:(v-lo)/(hi-lo),need:Math.ceil(hi-v)}}
function totalXP(){let t=0;for(const k in S.xp)t+=S.xp[k];return t}
function rank(n){let r=RANKS[0][1];for(const [l,name] of RANKS)if(n>=l)r=name;return r}
function isRest(d){const w=dow(d);return S.rest&&(w===0||w===6)}
function counts(d){const x=S.days[d];return !!x&&(x.xp>=60||x.done.am||x.done.pm)}
function streak(){let d=today(),s=0,g=0;if(!counts(d))d=addDays(d,-1);
  while(g++<800&&d>=S.start){if(counts(d))s++;else if(!(isRest(d)||S.frozen[d]))break;d=addDays(d,-1)}return s}
function checkStreak(){const s=streak();if(s>S.bestStreak)S.bestStreak=s;
  if(s>=7&&s%7===0&&S.freezeAt!==s&&counts(today())){S.freezeAt=s;if(S.freezes<2){S.freezes++;toast('Streak freeze earned')}}}
function applyFreeze(){const y=addDays(today(),-1);if(y<S.start||counts(y)||isRest(y)||S.frozen[y]||S.freezes<1)return;
  const save0=S.frozen[y];S.frozen[y]=true;let d=addDays(y,-1),prior=0,g=0;while(g++<30&&d>=S.start){if(counts(d)){prior=1;break}if(!(isRest(d)||S.frozen[d]))break;d=addDays(d,-1)}
  if(prior){S.freezes--;toast('A streak freeze saved yesterday');save()}else{if(save0)S.frozen[y]=save0;else delete S.frozen[y]}}

let G=null; /* the game or question session on screen */
/* Adding XP also notices a new level and a streak that has just been extended, so they can be celebrated (FR-2.19). */
function addXP(sk,n){n=Math.round(n);if(!n)return;const l0=lvl(totalXP(),120).n,c0=counts(today());S.xp[sk]=(S.xp[sk]||0)+n;day().xp+=n;if(G){G.xp+=n;head()}
  const l1=lvl(totalXP(),120).n;if(l1>l0)cele({type:'level',n:l1});if(!c0&&counts(today()))streakUp()}
function streakUp(){const s=streak();if(s>=2)cele({type:'streak',n:s})}
function mult(){const c=G?G.combo:0;return c>=8?2.5:c>=5?2:c>=3?1.5:1}
function toast(m,o){const t=document.createElement('div');t.className='toast';const sp=document.createElement('span');sp.textContent=m;t.appendChild(sp);
  if(o&&o.act){const b=document.createElement('button');b.className='btn';b.dataset.act=o.act;b.textContent=o.label;t.appendChild(b)}
  $('#toasts').appendChild(t);setTimeout(()=>t.remove(),o&&o.act?7000:2600)}

/* daily quests: three small goals a day */
const QUESTS3=[
 {id:'combo5',n:'Hit a 5-answer streak',sk:'mem',t:c=>c.combo5>=1},
 {id:'fa10',need:'fa',n:'Answer 10 Persian items',sk:'fa',t:c=>(c.fa||0)>=10,p:c=>[c.fa||0,10]},
 {id:'clear',n:'Clear every due card',sk:'mem',t:c=>c.clear>=1},
 {id:'mem2',n:'Play 2 memory games',sk:'mem',t:c=>(c.mem||0)>=2,p:c=>[c.mem||0,2]},
 {id:'talk',n:'Save a talking point',sk:'social',t:c=>c.talk>=1},
 {id:'both',n:'Complete both rides',sk:'know',t:c=>c.both>=1},
 {id:'perfect',n:'Score 100% in a quiz',sk:'know',t:c=>c.perfect>=1},
 {id:'poet3',need:'poet',n:'Get 3 poetry answers right',sk:'poet',t:c=>(c.ok_poet||0)>=3,p:c=>[c.ok_poet||0,3]},
 {id:'arch5',need:'arch',n:'Get 5 architect answers right',sk:'arch',t:c=>(c.ok_arch||0)>=5,p:c=>[c.ok_arch||0,5]},
 {id:'calm',n:'Finish a breathing session',sk:'calm',t:c=>c.calm>=1},
 {id:'est',n:'Land an estimate within 25%',sk:'know',t:c=>c.est>=1},
 {id:'ok20',n:'Answer 20 questions right',sk:'know',t:c=>(c.ok||0)>=20,p:c=>[c.ok||0,20]}];
function todayQuests(d=today()){return QUESTS3.filter(q=>!q.need||on(q.need)).map(q=>[hash(d+q.id),q]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1])}
function emit(k,n=1){const c=day().c;c[k]=(c[k]||0)+n;checkQuests()}
function checkQuests(){const D0=day();for(const q of todayQuests())if(!D0.q[q.id]&&q.t(D0.c)){D0.q[q.id]=1;addXP(q.sk,25);toast('Quest done: '+q.n+' · +25 XP')}}

/* badges: [id, icon from the 3D set, name, how to earn it, test] */
const BADGES=[
 ['ride1','ride','First ride','Complete a ride',()=>S.stats.rides>=1],
 ['round','ride','Round trip','Both rides in a day',()=>Object.values(S.days).some(d=>d.done.am&&d.done.pm)],
 ['s3','progress','On a roll','3-day streak',()=>S.bestStreak>=3],
 ['s7','progress','Habit formed','7-day streak',()=>S.bestStreak>=7],
 ['s30','progress','Unstoppable','30-day streak',()=>S.bestStreak>=30],
 ['fa25','persian','Wordsmith','Meet 25 Persian words',()=>W.filter((_,i)=>S.seen['w'+i]||S.seen['wr'+i]).length>=25],
 ['fa60','persian','Lexicon','Meet 60 Persian words',()=>W.filter((_,i)=>S.seen['w'+i]||S.seen['wr'+i]).length>=60],
 ['poet20','poetry','Divan reader','20 poetry answers right',()=>(S.stats.okT.poet||0)>=20],
 ['arch50','architect','Architect’s eye','50 architect answers right',()=>(S.stats.okT.arch||0)>=50],
 ['perfect','quiz','Flawless','A perfect quiz',()=>S.stats.perfect>=1],
 ['combo10','arcade','On fire','10-answer streak',()=>S.best.combo>=10],
 ['span8','memory','Digit wizard','Digit span of 8',()=>S.best.span>=8],
 ['corsi6','memory','Pathfinder','Grid sequence of 6',()=>S.best.corsi>=6],
 ['talk10','talk','Raconteur','Save 10 talking points',()=>S.talk.length>=10],
 ['head5','people','Newshound','Turn 5 headlines into cards',()=>S.stats.heads>=5],
 ['calm10','breathing','Still water','10 breathing sessions',()=>S.stats.breath>=10],
 ['lvl10','knowledge','Level 10','Reach overall level 10',()=>lvl(totalXP(),120).n>=10],
 ['acc','estimate','Sharpshooter','85% accuracy over 200 answers',()=>S.stats.ans>=200&&S.stats.ok/S.stats.ans>=.85]];
function checkBadges(){for(const b of BADGES)if(!S.badges[b[0]]&&b[4]()){S.badges[b[0]]=today();toast('Badge earned: '+b[2])}}

/* ================= deck (spaced repetition) ================= */
const INT=[0,1,2,4,8,16,35,70];
function deckAdd(it,front,back){const id=it.id;if(S.flag[id])return;const ex=S.deck[id];
  if(ex){ex.box=1;ex.due=addDays(today(),1);return}
  S.deck[id]={f:front!=null?front:(it.qfa?'':it.q),ffa:it.qfa||'',b:back!=null?back:it.a,bfa:!!it.optfa,x:it.x||'',t:it.t,box:1,due:addDays(today(),1)}}
function dueList(d=today()){return Object.keys(S.deck).filter(k=>S.deck[k].due<=d)}

/* ================= celebrations (FR-2.19, FR-2.20): under two seconds, a tap skips, Reduce Motion turns them off ================= */
const CELE=[];let celeTimer=null;
function cele(c){if(!CELE.some(x=>x.type===c.type))CELE.push(c)}
function celeText(c){return{ride:['ride','Ride complete',c.k==='am'?'A great start to the day':'You made it home sharper'],level:['arcade','Level '+c.n,rank(c.n)],streak:['progress',c.n+'-day streak','Come back tomorrow to keep it'],
  tier:[TICON[c.t]||'quiz',(TOP[c.t]||TOP.know).n+': level '+c.n,(typeof LVN!=='undefined'?LVN[c.n]:'')+' questions from now on']}[c.type]}
function playCele(){if(celeTimer||!CELE.length)return;const c=CELE.shift(),T=celeText(c);
  if(reduced()){toast(T[1]+' · '+T[2]);return playCele()}
  const el=$('#cele');const who=firstName();
  el.innerHTML=`<div class="brand"><i></i>Commute Quest</div><span class="trail t1"></span><span class="trail t2"></span><div class="burst">${ico(T[0],150)}</div><h1>${esc(T[1])}</h1><p>${esc(T[2])}${who?' · '+esc(who):''}</p>`;
  el.hidden=false;celeTimer=setTimeout(endCele,1800)}
function endCele(){clearTimeout(celeTimer);celeTimer=null;const el=$('#cele');if(el){el.hidden=true;el.innerHTML=''}playCele()}

/* ================= the game screen ================= */
function openSheet(title,onDone){if(G&&G.timers)G.timers.forEach(clearTimeout);Voice.stop();G={combo:0,xp:0,onDone:onDone||null,timers:[],ctl:null,say:{},sayHead:null};
  setTitle(title);$('#sheet').classList.add('on');body('');head();$('#shBody').scrollTop=0}
function setTitle(t){$('#shTitle').textContent=t}
function body(h,foot){Voice.stop();$('#gb').innerHTML=h;$('#shFoot').innerHTML=foot||''}
function later(f,ms){const t=setTimeout(f,ms);if(G)G.timers.push(t);return t}
function closeSheet(){Voice.stop();if(G){G.timers.forEach(clearTimeout);if(G.ctl)G.ctl.abort()}G=null;$('#sheet').classList.remove('on');save();render();playCele()}
function pbar(i,n){return `<div class="pbar" role="img" aria-label="Progress: ${i} of ${n}"><i style="width:${Math.round(i/n*100)}%"></i></div>`}
/* The top-right corner of the game screen: a speaker on question screens, the XP earned so far elsewhere. */
function head(){if(!G)return;const r=$('#shRight');if(!r)return;let h='';
  if(G.sayHead){const t=G.sayHead();if(Voice.can(t,S.voice))h=`<button class="round spk${Voice.speaking('head')?' on':''}" data-act="say" data-k="head" aria-label="${esc(G.sayLabel||'Read aloud')}">${GL.speaker}</button>`}
  else if(!G.plain){if(G.combo>=2)h+=`<span class="xchip${G.combo>=3?' hot':''}">${G.combo} in a row</span>`;h+=`<span class="xchip" id="shXp">+${G.xp} XP</span>`}
  r.innerHTML=h}
function spk(key,texts,label){if(!S.voice.read.x||!Voice.can(texts,S.voice))return '';G.say[key]=texts;
  return `<button class="spk${Voice.speaking(key)?' on':''}" data-act="say" data-k="${key}" aria-label="${esc(label)}">${GL.speaker}</button>`}
function sayNow(k){if(!G)return;const t=k==='head'?(G.sayHead?G.sayHead():null):G.say[k];if(!t)return;Voice.say(k,t,S.voice,markSpk);markSpk()}
function markSpk(){document.querySelectorAll('[data-act="say"]').forEach(b=>b.classList.toggle('on',Voice.speaking(b.dataset.k)))}
function finish(title,big,lines,extra=''){const f=G&&G.onDone;const xp=G?G.xp:0;if(G){G.sayHead=null;G.quiz=null;G.plain=true}const nx=f&&rideMode?peekNext():null;
  body(`<div class="result"><p class="kicker">${esc(title)}</p><div class="big">${big}</div>${lines.map(l=>`<p class="muted">${l}</p>`).join('')}<span class="pill line lg">+${xp} XP</span>${extra}</div>
   ${nx?`<div class="nextup">${ico(nx.ic)}<span class="grow"><span class="kicker">Next up</span><br><b>${esc(nx.n)}</b> · ${nx.min} min</span></div>`:''}`,
   `<button class="main" data-act="cont">${nx?'Next stage':'Continue'}${GL.arrow}</button>`);head();save();playCele()}

/* ---- questions: tip before answering, short explanation after, longer version on request (US-1.4 to US-1.6) ---- */
function runQuiz(title,items,o={}){openSheet(title,o.onDone);items=(items||[]).filter(it=>it&&!S.flag[it.id]);
  if(!items.length)return finish(title,'0',['There are no questions to play here yet.']);
  G.quiz={items,i:0,ok:0,recall:!!o.recall,title,note:o.note||''};drawQ()}
function qLabel(it,st){if(it.src==='ai'&&it.kind==='daily'){const q=questFor(it.date);const p=q?q.ids.indexOf(it.id):-1;if(p>=0)return `Daily quest · ${p+1} of ${q.ids.length}`}
  return `${st.title} · ${st.i+1} of ${st.items.length}`}
/* Q4: using the tip halves the XP. FR-3.18: a quarter more XP for each level above 1. */
const worth=st=>{const it=st.items[st.i];return Math.max(1,Math.round(10*mult()*(st.tipUsed?.5:1)*(1+.25*(lvOf(it)-1))))};
function drawQ(){const st=G.quiz,it=st.items[st.i];st.ans=null;st.tipOn=false;st.tipUsed=false;st.more=false;it._o=shuffle([it.a,...it.o.slice(0,3)]);paintQ();$('#shBody').scrollTop=0;
  if(S.voice.auto&&G.sayHead&&Voice.can(G.sayHead(),S.voice))sayNow('head')}
function paintQ(){const st=G.quiz,it=st.items[st.i],T=TOP[it.t]||TOP.know;G.say={};setTitle(qLabel(it,st));G.sayLabel='Read the question aloud';
  G.sayHead=()=>{const r=S.voice.read,t=[];if(r.q){if(it.qfa)t.push(it.qfa);t.push(it.q)}if(r.o)it._o.forEach((x,k)=>t.push('ABCD'[k]+'. '+x));return t};
  body(`${pbar(st.i,st.items.length)}${comboBar()}${st.note&&st.i===0?`<p class="banner">${esc(st.note)}</p>`:''}
   <div class="qmeta"><span class="tp">${ico(TICON[it.t]||'quiz',34)}${esc(T.n)}</span>${lvChip(it)}${st.tipUsed?`<span class="pill grey" id="worth">Tip used · worth ${worth(st)} XP</span>`:`<span class="pill line" id="worth">Worth ${worth(st)} XP</span>`}</div>
   ${it.qfa?`<div class="bigfa" lang="fa">${esc(it.qfa)}</div>`:''}<h1 class="qtext${it.q.length>90?' sm':''}">${mixed(it.q)}</h1>
   <div class="opts">${it._o.map((x,k)=>`<button class="opt${it.optfa?' fa':''}" data-act="pick" data-k="${k}"${it.optfa?' lang="fa"':''}><span class="ol" aria-hidden="true">${'ABCD'[k]}</span><span>${it.optfa?esc(x):mixed(x)}</span></button>`).join('')}</div>
   ${st.tipOn?`<div class="tipbox" id="tipbox"><p class="label">Tip</p><p>${mixedBlock(tipFor(it))}</p></div>`:''}`,
   `<button class="btn outline wide" data-act="tip" aria-expanded="${!!st.tipOn}">${st.tipOn?'Hide the tip':st.tipUsed?'Show the tip again':'Show a tip · half XP'}</button><p class="note center">Stored on your phone. No signal needed.</p>`);
  head()}
function toggleTip(){const st=G&&G.quiz;if(!st||st.ans)return;st.tipOn=!st.tipOn;if(st.tipOn)st.tipUsed=true;paintQ();const b=$('#tipbox');if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'})}
function pickAns(k){const st=G.quiz;if(!st||st.ans)return;const it=st.items[st.i];const ok=it._o[k]===it.a;const sk=(TOP[it.t]||TOP.know).sk;let gain;
  S.stats.ans++;emit('ans');if(it.t==='fa')emit('fa');
  if(ok){gain=worth(st);st.ok++;S.stats.ok++;S.stats.okT[it.t]=(S.stats.okT[it.t]||0)+1;emit('ok');emit('ok_'+it.t);
    G.combo++;if(G.combo>S.best.combo)S.best.combo=G.combo;if(G.combo===5)emit('combo5');addXP(sk,gain);
    if(!st.recall&&!S.seen[it.id]){const L=day().learned;if(L.length<40&&!L.some(x=>x.id===it.id))L.push({id:it.id,t:it.t,q:it.q,qfa:it.qfa||'',a:it.a,o:it.o,optfa:!!it.optfa,x:it.x||''})}
    if(it.t==='fa'&&!S.seen[it.id]&&(day().c.newfa||0)<10){emit('newfa');deckAdd(it,it.qfa?it.qfa:it.q,it.a);if(it.qfa&&S.deck[it.id]){S.deck[it.id].ffa=it.qfa;S.deck[it.id].f=''}}
  }else{gain=2;G.combo=0;addXP(sk,2);deckAdd(it);if(it.qfa&&S.deck[it.id]){S.deck[it.id].ffa=it.qfa;S.deck[it.id].f=it.q}}
  st.ans={k,ok,text:it._o[k],gain,say:cheerLine(ok,it),fresh:true};S.seen[it.id]=(S.seen[it.id]||0)+1;libRecord(it,ok,it._o[k],st.tipUsed);
  if(!st.recall)rate(it,ok,st.tipUsed);if(RIDE){const D0=day();D0.rs=D0.rs||{};const rs=D0.rs[RIDE.k]||(D0.rs[RIDE.k]=[0,0]);rs[1]++;if(ok)rs[0]++}
  save();paintA();st.ans.fresh=false;$('#shBody').scrollTop=0;
  if(S.voice.auto&&G.sayHead&&Voice.can(G.sayHead(),S.voice))sayNow('head')}
function paintA(){const st=G.quiz,it=st.items[st.i],a=st.ans,last=st.i+1>=st.items.length;G.say={};
  const short=it.x||('The answer is '+it.a+'.'),long=it.more||'',inDeck=!!S.deck[it.id];G.sayLabel='Read the answer aloud';
  G.sayHead=()=>{const r=S.voice.read,t=[];if(r.a)t.push(it.a);if(r.x){t.push(short);if(st.more&&long)t.push(long)}return t};
  body(`${pbar(st.i+1,st.items.length)}
   <div class="verdict${a.fresh?(a.ok?' pop':' shake'):''}"><span class="vdot${a.ok?'':' bad'}" aria-hidden="true">${a.ok?GL.checkBig:GL.crossBig}${a.fresh&&a.ok?sparks():''}</span><h1>${a.ok?'Correct':'Not quite'}</h1><span class="pill line lg">+${a.gain} XP</span></div>
   <p class="cheer${a.ok?'':' soft'}">${mixed(a.say||'')}</p>
   <div class="qa"><p class="q">${it.qfa?`<span class="fa" lang="fa" dir="rtl">${esc(it.qfa)}</span> · `:''}${mixed(it.q)}</p><p class="a${it.optfa?' fa':''}"${it.optfa?' lang="fa"':''}>${it.optfa?esc(it.a):mixed(it.a)}</p>
    ${a.ok?'':`<p class="yours">You chose ${it.optfa?`<span class="fa" lang="fa" dir="rtl">${esc(a.text)}</span>`:'“'+mixed(a.text)+'”'}. This one goes into your deck for tomorrow.</p>`}${st.tipUsed&&a.ok?'<p class="note">The tip halved the XP for this question.</p>':''}</div>
   <section class="xcard"><div class="xh"><h2 class="label">In short</h2>${spk('short',[short],'Read the short explanation aloud')}</div><p id="xshort">${mixedBlock(short)}</p></section>
   ${long?`<section class="xcard"><button class="more" data-act="more" aria-expanded="${!!st.more}">Tell me more<span>On your phone ${st.more?GL.up:GL.down}</span></button>
     ${st.more?`<p class="long" id="xlong">${mixedBlock(long)}</p>${readLinks(it)}<div class="row" style="justify-content:flex-end">${spk('long',[long],'Read the longer explanation aloud')}</div>`:''}</section>`:''}
   ${digBtn(it.id)?`${digBtn(it.id)}<span id="digslot"></span>`:''}
   <div class="pair"><button class="btn" data-act="todeck" ${inDeck?'disabled':''}>${inDeck?'In your deck':'Add to deck'}</button>${askBtn(it)}</div>
   <button class="link" data-act="flag" style="align-self:center">Report a mistake in this question</button>`,
   `<button class="main" data-act="nextq">${last?'See score':'Next question'}${GL.arrow}</button>`);head()}
function nextQ(){const st=G.quiz;if(!st||!st.ans)return;st.i++;if(st.i<st.items.length)return drawQ();
  const n=st.items.length,pct=Math.round(st.ok/n*100);if(st.ok===n&&n>=3){S.stats.perfect++;emit('perfect');addXP('know',15)}
  finish(st.recall?'Recall':'Quiz',`${st.ok}/${n}`,[pct===100?'A perfect round. +15 bonus XP.':pct>=70?'A strong round.':pct>=40?'Good effort. Misses go to your deck.':'A tough one. Your deck will bring these back.'])}
/* NFR-21: a flagged question leaves this person's rides and deck. */
function flagItem(id){S.flag[id]=1;delete S.deck[id];const r=LIB.get(id);if(r){r.flagged=true;Store.put('lib',r).catch(()=>{})}save();toast('Thank you. You will not be asked this question again.')}
const PRAISE=['Correct!','Nailed it.','Yes!','Sharp.','Spot on.','Exactly.','Bravo. آفرین!','Well remembered.'];
function pickPraise(){return PRAISE[Math.floor(Math.random()*PRAISE.length)]+(G.combo>=3?` ${G.combo} in a row.`:'')}

/* item pickers: pickItems() is in js/feed.js. It leaves out answered questions and picks by the person's level. */
function pickWords(n){return W.map((w,i)=>[(S.seen['w'+i]||0)+(S.seen['wr'+i]||0)+Math.random()*.9,i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])}
function faQuiz(n=6,onDone){const items=pickItems(['fa'],n,null,{exact:true});runQuiz('Persian vocabulary',items,{onDone,note:REPLAY?REPLAYNOTE:''})}
function poemQuiz(rounds=3,onDone){const items=pickItems(['poet'],rounds*2,null,{exact:true});runQuiz('Couplet duel',items,{onDone,note:REPLAY?REPLAYNOTE:''})}
/* FR-1.09 and FR-1.10: a quiz stage of a ride uses today's AI quest first. Without a quest it uses built-in questions and says so in one line. */
function stageQuiz(title,topics,n,onDone,only){const q=questFor(today());let ai=[];
  if(q)ai=q.ids.map(id=>AIQ.get(id)).filter(x=>x&&!answered(x.id)&&!S.flag[x.id]&&(!only||x.t===only)).slice(0,n);
  const items=ai.concat(ai.length<n?pickItems(topics,n-ai.length,dayTopics(today())):[]);
  runQuiz(title,items,{onDone,note:REPLAY?REPLAYNOTE:q||FEED.size?'':'New question packs are not on this phone yet, so this ride uses built-in questions.'})}

/* ================= rides: the plan for any day (FR-2.13) ================= */
const STG={
 due:{n:'Cards due today',ic:'deck',tp:'Deck',ty:'Recall',w:3,xp:30,run:f=>runReview(f,10)},
 persian:{n:'Persian',need:'fa',ic:'persian',tp:'Persian',ty:'Game',w:4,xp:40,names:['Word match','Vocabulary','Proverb builder','Memory pairs'],
   run:(f,d)=>{const k=vary(d,4);if(k===0)runMatch(f);else if(k===1)faQuiz(6,f);else if(k===2)runProverb(f);else runPairs(f)}},
 brain:{n:'Quick quiz',ic:'quiz',tp:'Mixed',ty:'Quiz',w:5,xp:50,run:f=>stageQuiz('Quick quiz',['people','sport','tech','music','know','week'],5,f)},
 arch:{n:'Architect practice',need:'arch',ic:'architect',tp:'Architect',ty:'Quiz',w:4,xp:55,run:f=>stageQuiz('Architect practice',['arch'],3,()=>runAnagram(2,f),'arch')},
 talk:{n:'Talking point',ic:'talk',tp:'Talking points',ty:'Story',w:2,xp:15,run:f=>runTalk(f)},
 puzzle:{n:'Estimation puzzle',ic:'estimate',tp:'Estimation',ty:'Puzzle',w:2,xp:40,run:f=>runEstimate(f)},
 recall:{n:'Morning recall',ic:'quiz',tp:'Recall',ty:'Quiz',w:6,xp:60,run:f=>{const L=shuffle(day().learned).filter(x=>!S.flag[x.id]).slice(0,6).map(x=>itemById(x.id)||Object.assign({tip:'',more:''},x));if(L.length>=3)runQuiz('Morning recall',L,{onDone:f,recall:true});else runReview(f,8)}},
 memory:{n:'Memory challenge',ic:'memory',tp:'Memory',ty:'Game',w:5,xp:35,run:(f,d)=>{const k=vary(d,on('fa')?3:2);if(k===0)runDigits(f);else if(k===1)runCorsi(f);else runPairs(f)}},
 poem:{n:'Couplet duel',need:'poet',ic:'poetry',tp:'Poetry',ty:'Quiz',w:7,xp:60,run:f=>poemQuiz(3,f)},
 quiz2:{n:'Mixed quiz',ic:'quiz',tp:'Mixed',ty:'Quiz',w:5,xp:50,run:f=>stageQuiz('Mixed quiz',['sport','music','people','know'],5,f)},
 breathe:{n:'Slow breathing',ic:'breathing',tp:'Calm',ty:'Calm',w:2,xp:20,run:f=>runBreathe(f,2)}};
const PLAN={am:{10:['persian','brain','talk'],20:['due','persian','brain','arch','talk'],30:['due','persian','brain','arch','talk','puzzle']},
            pm:{10:['recall','memory','breathe'],20:['recall','memory','poem','breathe'],30:['recall','memory','poem','quiz2','breathe']}};
const vary=(d,n)=>((diff(S.start,d)%n)+n)%n;
function kind(){const D0=S.days[today()];if(D0&&D0.kind)return D0.kind;return new Date().getHours()<14?'am':'pm'}
function plan(k=kind()){const base=PLAN[k][S.len]||PLAN[k][20];const p=base.filter(id=>!STG[id].need||on(STG[id].need));
  for(const x of (k==='am'?['quiz2','puzzle','memory']:['quiz2','talk','puzzle'])){if(p.length>=base.length)break;if(p.includes(x))continue;const bi=p.indexOf('breathe');if(bi>=0)p.splice(bi,0,x);else p.push(x)}return p}
/* Minutes per stage: the ride length shared out by each stage's weight, always adding up to the ride length. */
function stageMins(k){const p=plan(k),tot=p.reduce((a,id)=>a+STG[id].w,0);const raw=p.map(id=>S.len*STG[id].w/tot);const ms=raw.map(x=>Math.max(1,Math.floor(x)));
  let left=S.len-ms.reduce((a,b)=>a+b,0);const order=raw.map((x,i)=>[x-Math.floor(x),i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  for(let j=0;left>0;j++,left--)ms[order[j%order.length]]++;
  for(let g=0;left<0&&g<60;g++){const i=ms.indexOf(Math.max(...ms));if(ms[i]<=1)break;ms[i]--;left++}
  return ms}
function stageInfo(id,k,d=today()){const s=STG[id],p=plan(k),i=p.indexOf(id);return{id,k,n:s.names?s.names[vary(d,s.names.length)]:s.n,ic:s.ic,tp:s.tp,ty:s.ty,xp:s.xp,min:i>=0?stageMins(k)[i]:Math.max(1,s.w)}}
/* Two topics get a little extra weight each day, so the week has a shape. It depends only on the date and the chosen topics. */
function dayTopics(d){const ts=ALLTOPICS.filter(t=>S.topics.includes(t));if(ts.length<=2)return ts;const i=((diff('2026-01-05',d)%ts.length)+ts.length)%ts.length;return[ts[(i*2)%ts.length],ts[(i*2+1)%ts.length]]}
let rideMode=false,RIDE=null;
function nextStage(k=kind()){return plan(k).find(id=>!day().rides[k][id])}
/* FR-2.05: the next exercise is the first unfinished stage of the ride for the time of day; when both rides are done it previews tomorrow's first stage. */
function nextUp(){const t=today(),k=kind();let id=nextStage(k);if(id)return{d:t,k,id};const o=k==='am'?'pm':'am';id=nextStage(o);if(id)return{d:t,k:o,id};
  const tm=addDays(t,1);return{d:tm,k:'am',id:plan('am')[0],preview:true}}
function peekNext(){if(!RIDE)return null;const id=plan(RIDE.k).find(x=>!day().rides[RIDE.k][x]&&x!==RIDE.id);return id?stageInfo(id,RIDE.k):null}
function runStage(id,k=kind()){RIDE={k,id};STG[id].run(()=>completeStage(k,id),today())}
function startRide(k){const id=nextStage(k);if(!id)return;if(k!==kind()){day().kind=k;save()}rideMode=true;runStage(id,k)}
function completeStage(k,id){const D0=day(),c0=counts(today());D0.rides[k][id]=true;RIDE=null;const nx=nextStage(k);
  if(!nx&&!D0.done[k]){D0.done[k]=true;S.stats.rides++;if(D0.done.am&&D0.done.pm)emit('both');rideMode=false;if(!c0&&counts(today()))streakUp();save();return chest(k)}
  save();if(rideMode&&nx)return runStage(nx,k);rideMode=false;render();playCele()}
function chest(k){openSheet(k==='am'?'To work ride':'Home ride');G.plain=true;const bonus=20+Math.floor(Math.random()*21);addXP('know',bonus);
  const f=F[Math.floor(Math.random()*F.length)];let fz='';if(S.freezes<2&&Math.random()<.12){S.freezes++;fz='<p class="lime" style="font-weight:700">Lucky drop: a streak freeze</p>'}
  const s=streak();CELE.unshift({type:'ride',k});const stars=rideStars(k);
  body(`<div class="result">${ico('ride',120)}<p class="kicker">Commute Quest</p><h1>Ride complete</h1>${stars.html}<p class="muted">${k==='am'?'A great start to the day.':'You made it home sharper.'}</p><span class="pill line lg">Ride bonus +${bonus} XP</span>${fz}
   <p class="muted small">${s}-day streak</p></div>
   <div class="fact"><p class="label">Bonus fact</p><b>${esc(f[0])}</b><p>${esc(f[1])}</p></div>`,
   `<button class="main" data-act="close">Done</button>`);head();save();playCele()}
