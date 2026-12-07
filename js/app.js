/* Commute Quest app logic. Plain JavaScript, no build step. */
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

/* build quiz item pool */
const ITEMS=[];const BYID={};
for(const t in QD)QD[t].forEach((r,i)=>{const it={id:t+i,t,q:r[0],a:r[1],o:r[2],x:r[3]};ITEMS.push(it);BYID[it.id]=it});
function wordItem(i,rev){const w=W[i];const others=pick(W.filter((_,k)=>k!==i),3);
  return rev?{id:'wr'+i,t:'fa',wi:i,q:`How do you say “${w[1]}” in Persian?`,a:w[0],o:others.map(x=>x[0]),optfa:true,x:''}
            :{id:'w'+i,t:'fa',wi:i,q:'What does this mean?',qfa:w[0],a:w[1],o:others.map(x=>x[1]),x:''}}
function coupletItems(i){const c=C[i];const oth=pick(C.filter((_,k)=>k!==i),3);const poets=pick([...new Set(C.map(x=>x[0]))].filter(p=>p!==c[0]),3);
  const faOf=p=>(C.find(x=>x[0]===p)||[])[1]||'';
  return[{id:'c'+i,t:'poet',q:'Finish the couplet',qfa:c[2],a:c[3],o:oth.map(x=>x[3]),optfa:true,x:c[4]},
         {id:'cp'+i,t:'poet',q:'Who wrote it?',qfa:c[2]+' / '+c[3],a:c[0]+' · '+c[1],o:poets.map(p=>p+' · '+faOf(p)),x:c[4]}]}

/* ================= state: several people on one phone ================= */
const VERSION='1.0.0';
const DKEY='cq.device';const pkey=id=>'cq.p.'+id;
function readLS(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function writeLS(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
let D=Object.assign({profiles:[],last:null,welcomed:false,relayPass:''},readLS(DKEY)||{});
function saveDevice(){writeLS(DKEY,D)}
const ALLTOPICS=['fa','poet','music','people','sport','tech','arch','know'];
const COLORS=['#6fb8ff','#4fb3a0','#e9c46a','#f09bb8','#e07a5f','#c4a2f0','#a8d672','#f4a261'];
function blank(id){return{v:1,id:id||'',name:'',color:COLORS[0],topics:ALLTOPICS.slice(),start:today(),updated:0,xp:{},days:{},deck:{},seen:{},best:{span:0,corsi:0,pairs:0,match:0,combo:0},badges:{},freezes:0,frozen:{},freezeAt:0,talk:[],heads:[],fresh:[],len:20,rest:true,stats:{ans:0,ok:0,okT:{},rides:0,breath:0,perfect:0,heads:0},span:5,corsiL:3,bestStreak:0,goal:150}}
function norm(o,id){const b=blank(id);const s=Object.assign(b,o||{});s.stats=Object.assign(b.stats,(o||{}).stats);s.best=Object.assign(blank().best,(o||{}).best);s.id=id;if(!Array.isArray(s.topics)||!s.topics.length)s.topics=ALLTOPICS.slice();return s}
let S=null;
function day(d=today()){return S.days[d]||(S.days[d]={xp:0,rides:{am:{},pm:{}},done:{am:false,pm:false},learned:[],c:{},q:{}})}
let saveWarned=false;
function save(){if(!S)return;checkBadges();checkStreak();S.updated=Date.now();
  if(!writeLS(pkey(S.id),S)&&!saveWarned){saveWarned=true;toast('This phone’s storage is full. Make a backup in Me.')}
  const m=D.profiles.find(p=>p.id===S.id);if(m&&(m.name!==S.name||m.color!==S.color)){m.name=S.name;m.color=S.color;saveDevice()}}
const on=t=>!!S&&S.topics.includes(t==='week'?'people':t);
const onTopics=list=>{const l=list.filter(on);return l.length?l:S.topics.map(t=>t).concat(S.topics.includes('people')?['week']:[])};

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
  if(s>=7&&s%7===0&&S.freezeAt!==s&&counts(today())){S.freezeAt=s;if(S.freezes<2){S.freezes++;toast('❄️ Streak freeze earned')}}}
function applyFreeze(){const y=addDays(today(),-1);if(y<S.start||counts(y)||isRest(y)||S.frozen[y]||S.freezes<1)return;
  const save0=S.frozen[y];S.frozen[y]=true;let d=addDays(y,-1),prior=0,g=0;while(g++<30&&d>=S.start){if(counts(d)){prior=1;break}if(!(isRest(d)||S.frozen[d]))break;d=addDays(d,-1)}
  if(prior){S.freezes--;toast('❄️ A streak freeze saved yesterday');save()}else{if(save0)S.frozen[y]=save0;else delete S.frozen[y]}}

let G=null; /* current game session */
function addXP(sk,n){n=Math.round(n);if(!n)return;S.xp[sk]=(S.xp[sk]||0)+n;day().xp+=n;if(G){G.xp+=n;head()}floatXP(n)}
function mult(){const c=G?G.combo:0;return c>=8?2.5:c>=5?2:c>=3?1.5:1}
function head(){if(!G)return;$('#shXp').hidden=!!G.plain;$('#shXp').textContent='+'+G.xp+' XP';const cb=$('#shCombo');if(G.combo>=2){cb.hidden=false;cb.textContent='🔥 '+G.combo+'  ×'+mult();cb.className='xchip'+(G.combo>=3?' hot':'')}else cb.hidden=true}
let lastFloat=0;function floatXP(n){/* light feedback without spamming */}
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),2600)}

/* quests */
const QUESTS=[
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
function todayQuests(){const d=today();return QUESTS.filter(q=>!q.need||on(q.need)).map(q=>[hash(d+q.id),q]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1])}
function emit(k,n=1){const c=day().c;c[k]=(c[k]||0)+n;checkQuests()}
function checkQuests(){const D=day();for(const q of todayQuests())if(!D.q[q.id]&&q.t(D.c)){D.q[q.id]=1;addXP(q.sk,25);toast('✅ Quest done: '+q.n+' · +25 XP')}}

/* badges */
const BADGES=[
 ['ride1','🚆','First ride','Complete a ride',()=>S.stats.rides>=1],
 ['round','🔁','Round trip','Both rides in a day',()=>Object.values(S.days).some(d=>d.done.am&&d.done.pm)],
 ['s3','🔥','On a roll','3-day streak',()=>S.bestStreak>=3],
 ['s7','🗓️','Habit formed','7-day streak',()=>S.bestStreak>=7],
 ['s30','🏆','Unstoppable','30-day streak',()=>S.bestStreak>=30],
 ['fa25','📖','Wordsmith','Meet 25 Persian words',()=>W.filter((_,i)=>S.seen['w'+i]||S.seen['wr'+i]).length>=25],
 ['fa60','🪶','Lexicon','Meet 60 Persian words',()=>W.filter((_,i)=>S.seen['w'+i]||S.seen['wr'+i]).length>=60],
 ['poet20','🌹','Divan reader','20 poetry answers right',()=>(S.stats.okT.poet||0)>=20],
 ['arch50','🏛️','Architect’s eye','50 architect answers right',()=>(S.stats.okT.arch||0)>=50],
 ['perfect','💎','Flawless','A perfect quiz',()=>S.stats.perfect>=1],
 ['combo10','⚡','On fire','10-answer streak',()=>S.best.combo>=10],
 ['span8','🔢','Digit wizard','Digit span of 8',()=>S.best.span>=8],
 ['corsi6','🧭','Pathfinder','Grid sequence of 6',()=>S.best.corsi>=6],
 ['talk10','🎙️','Raconteur','Save 10 talking points',()=>S.talk.length>=10],
 ['head5','📰','Newshound','Turn 5 headlines into cards',()=>S.stats.heads>=5],
 ['calm10','🌊','Still water','10 breathing sessions',()=>S.stats.breath>=10],
 ['lvl10','⭐','Level 10','Reach overall level 10',()=>lvl(totalXP(),120).n>=10],
 ['acc','🎯','Sharpshooter','85% accuracy over 200 answers',()=>S.stats.ans>=200&&S.stats.ok/S.stats.ans>=.85]];
function checkBadges(){for(const b of BADGES)if(!S.badges[b[0]]&&b[4]()){S.badges[b[0]]=today();toast(b[1]+' Badge: '+b[2])}}

/* ================= deck (spaced repetition) ================= */
const INT=[0,1,2,4,8,16,35,70];
function deckAdd(it,front,back){const id=it.id;const ex=S.deck[id];
  if(ex){ex.box=1;ex.due=addDays(today(),1);return}
  S.deck[id]={f:front!=null?front:(it.qfa?'':it.q),ffa:it.qfa||(it.optfa?'':''),b:back!=null?back:it.a,bfa:!!it.optfa,x:it.x||'',t:it.t,box:1,due:addDays(today(),1)}}
function dueList(){const t=today();return Object.keys(S.deck).filter(k=>S.deck[k].due<=t)}

/* ================= sheet + games ================= */
function openSheet(title,onDone){if(G&&G.timers)G.timers.forEach(clearTimeout);G={combo:0,xp:0,onDone:onDone||null,timers:[],ctl:null};$('#shTitle').textContent=title;$('#sheet').classList.add('on');head();body('');$('#shBody').scrollTop=0}
function body(h){$('#gb').innerHTML=h}
function later(f,ms){const t=setTimeout(f,ms);if(G)G.timers.push(t);return t}
function closeSheet(){if(G){G.timers.forEach(clearTimeout);if(G.ctl)G.ctl.abort()}G=null;$('#sheet').classList.remove('on');save();render()}
function pbar(i,n){return `<div class="pbar"><i style="width:${Math.round(i/n*100)}%"></i></div>`}
function finish(title,big,lines,extra=''){
  const f=G&&G.onDone;const xp=G?G.xp:0;
  body(`<div class="result"><div class="eyebrow">${esc(title)}</div><div class="big">${big}</div>${lines.map(l=>`<p class="muted">${l}</p>`).join('')}<p style="color:var(--gold);font-weight:700">+${xp} XP</p>${extra}
   <button class="btn primary wide" data-act="cont">${f&&rideMode?'Next stage →':'Continue'}</button></div>`);save()}

/* ---- quiz engine ---- */
function runQuiz(title,items,o={}){
  openSheet(title,o.onDone);
  G.quiz={items,i:0,ok:0,ans:false,recall:!!o.recall};drawQ();
}
function drawQ(){const st=G.quiz;const it=st.items[st.i];const T=TOP[it.t]||TOP.know;const sk=SK[T.sk];
  it._o=shuffle([it.a,...it.o.slice(0,3)]);
  body(`${pbar(st.i,st.items.length)}
   <div class="spread small"><span class="chip" style="color:${sk.c};border-color:${sk.c}66">${esc(T.n)}</span><span class="muted">${st.i+1} / ${st.items.length}</span></div>
   ${it.qfa?`<div class="bigfa">${esc(it.qfa)}</div>`:''}
   <div class="qtext">${esc(it.q)}</div>
   <div class="opts">${it._o.map((x,k)=>`<button class="opt${it.optfa?' fa':''}" data-act="pick" data-k="${k}">${esc(x)}</button>`).join('')}</div>
   <div id="after"></div>`);$('#shBody').scrollTop=0}
function pickAns(k){const st=G.quiz;if(!st||st.ans)return;st.ans=true;const it=st.items[st.i];const ok=it._o[k]===it.a;const sk=(TOP[it.t]||TOP.know).sk;
  document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(it._o[j]===it.a)b.classList.add('ok');else if(j===k)b.classList.add('bad')});
  S.stats.ans++;emit('ans');if(it.t==='fa')emit('fa');
  if(ok){st.ok++;S.stats.ok++;S.stats.okT[it.t]=(S.stats.okT[it.t]||0)+1;emit('ok');emit('ok_'+it.t);
    G.combo++;if(G.combo>S.best.combo)S.best.combo=G.combo;if(G.combo===5)emit('combo5');
    addXP(sk,10*mult());
    if(!st.recall&&!S.seen[it.id]){const L=day().learned;if(L.length<40&&!L.some(x=>x.id===it.id))L.push({id:it.id,t:it.t,q:it.q,qfa:it.qfa||'',a:it.a,o:it.o,optfa:!!it.optfa,x:it.x||''})}
    if(it.t==='fa'&&!S.seen[it.id]&&(day().c.newfa||0)<10){emit('newfa');deckAdd(it,it.qfa?it.qfa:it.q,it.a);if(it.qfa){S.deck[it.id].ffa=it.qfa;S.deck[it.id].f=''}}
  }else{G.combo=0;addXP(sk,2);deckAdd(it);if(it.qfa){S.deck[it.id].ffa=it.qfa;S.deck[it.id].f=it.q}}
  S.seen[it.id]=(S.seen[it.id]||0)+1;head();
  const last=st.i+1>=st.items.length;
  $('#after').innerHTML=`<div class="explain"><div class="verdict ${ok?'ok':'bad'}">${ok?pickPraise():'Not quite. Added to your deck for tomorrow.'}</div>${it.x?`<p>${esc(it.x)}</p>`:''}
    <div class="row"><button class="btn primary" data-act="nextq">${last?'See score':'Next →'}</button>${it.t!=='fa'?moreBtn(it.q+' Answer: '+it.a):''}</div></div>`;
  const ex=$('#after');if(ex)ex.scrollIntoView({block:'nearest',behavior:'smooth'});save()}
const PRAISE=['Correct!','Nailed it.','Yes!','Sharp.','Spot on.','Exactly.','Bravo — آفرین!','Well remembered.'];
function pickPraise(){return PRAISE[Math.floor(Math.random()*PRAISE.length)]+(G.combo>=3?` 🔥 ${G.combo} in a row`:'')}
function nextQ(){const st=G.quiz;st.i++;st.ans=false;if(st.i<st.items.length)return drawQ();
  const n=st.items.length,pct=Math.round(st.ok/n*100);if(st.ok===n&&n>=3){S.stats.perfect++;emit('perfect');addXP('know',15)}
  finish(st.recall?'Recall':'Quiz',`${st.ok}/${n}`,[pct===100?'Perfect round. +15 bonus XP.':pct>=70?'Strong round.':pct>=40?'Good effort; misses go to your deck.':'Tough one. Your deck will bring these back.'])}

/* item pickers: prefer unseen and least-seen */
function pickItems(topics,n){const ts=onTopics(topics);const pool=ITEMS.filter(it=>ts.includes(it.t));return pool.map(it=>[(S.seen[it.id]||0)+Math.random()*.9,it]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])}
function pickWords(n){return W.map((w,i)=>[(S.seen['w'+i]||0)+(S.seen['wr'+i]||0)+Math.random()*.9,i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])}
function faQuiz(n=6,onDone){const ws=pickWords(n);runQuiz('Persian vocabulary',ws.map((i,k)=>wordItem(i,k%3===2)),{onDone})}
function poemQuiz(rounds=3,onDone){const idx=C.map((c,i)=>[(S.seen['c'+i]||0)+Math.random()*.9,i]).sort((a,b)=>a[0]-b[0]).slice(0,rounds).map(x=>x[1]);
  runQuiz('Couplet duel',idx.flatMap(coupletItems),{onDone})}

/* ---- word match ---- */
function runMatch(onDone){openSheet('Word match',onDone);const ws=pickWords(5);G.m={ws,L:shuffle(ws),R:shuffle(ws),sl:null,sr:null,done:[],miss:0,t0:Date.now()};drawMatch()}
function drawMatch(){const m=G.m;body(`<p class="muted small">Tap a Persian word, then its meaning. Speed and accuracy both count.</p>
  <div class="match"><div class="col">${m.L.map(i=>`<button class="mbtn fa${m.done.includes(i)?' gone':''}${m.sl===i?' sel':''}" data-act="mL" data-i="${i}">${esc(W[i][0])}</button>`).join('')}</div>
  <div class="col">${m.R.map(i=>`<button class="mbtn${m.done.includes(i)?' gone':''}${m.sr===i?' sel':''}" data-act="mR" data-i="${i}">${esc(W[i][1])}</button>`).join('')}</div></div>
  <p class="small muted" style="text-align:center">${m.done.length}/5 matched · ${m.miss} miss${m.miss===1?'':'es'}</p>`)}
function onMatch(side,i){const m=G.m;if(side==='L')m.sl=i;else m.sr=i;
  if(m.sl!=null&&m.sr!=null){if(m.sl===m.sr){m.done.push(i);G.combo++;if(G.combo===5)emit('combo5');addXP('fa',8*mult());emit('fa');emit('ok');
      const id='w'+i;if(!S.seen[id]&&(day().c.newfa||0)<10){emit('newfa');S.deck[id]=S.deck[id]||{f:'',ffa:W[i][0],b:W[i][1],x:'',t:'fa',box:1,due:addDays(today(),1)}}
      S.seen[id]=(S.seen[id]||0)+1;m.sl=m.sr=null;drawMatch();
      if(m.done.length===5){const s=Math.round((Date.now()-m.t0)/1000);if(m.miss===0)addXP('fa',10);if(!S.best.match||s<S.best.match)S.best.match=s;
        finish('Word match',s+'s',[m.miss?`${m.miss} miss${m.miss>1?'es':''}`:'No misses: +10 bonus XP',`Best time: ${S.best.match}s`])}}
    else{m.miss++;G.combo=0;const a=m.sl,b=m.sr;m.sl=m.sr=null;drawMatch();document.querySelectorAll(`[data-act="mL"][data-i="${a}"],[data-act="mR"][data-i="${b}"]`).forEach(x=>x.classList.add('shake'))}
  }else drawMatch();head()}

/* ---- memory pairs ---- */
function runPairs(onDone){openSheet('Memory pairs',onDone);const ws=pickWords(6);G.p={cards:shuffle(ws.flatMap(i=>[{i,s:'fa'},{i,s:'en'}])),up:[],won:[],moves:0,lock:false};drawPairs();emit('mem')}
function drawPairs(){const p=G.p;body(`<p class="muted small">Flip two cards: match each Persian word with its meaning. Fewer moves = more XP.</p>
  <div class="pairs">${p.cards.map((c,k)=>{const up=p.up.includes(k)||p.won.includes(c.i);return `<button class="card${up?' up':''}${c.s==='fa'?' fa':''}${p.won.includes(c.i)?' won':''}" data-act="flip" data-k="${k}" aria-label="card ${k+1}">${up?esc(c.s==='fa'?W[c.i][0]:W[c.i][1]):'<span class="back">✦</span>'}</button>`}).join('')}</div>
  <p class="small muted" style="text-align:center">Moves: ${p.moves} · ${p.won.length}/6 pairs${S.best.pairs?` · best ${S.best.pairs}`:''}</p>`)}
function onFlip(k){const p=G.p;if(p.lock||p.up.includes(k)||p.won.includes(p.cards[k].i))return;p.up.push(k);
  if(p.up.length===2){p.moves++;const [a,b]=p.up.map(x=>p.cards[x]);
    if(a.i===b.i){p.won.push(a.i);p.up=[];addXP('mem',6);addXP('fa',3);emit('fa');S.seen['w'+a.i]=(S.seen['w'+a.i]||0)+1;
      if(p.won.length===6){drawPairs();if(!S.best.pairs||p.moves<S.best.pairs)S.best.pairs=p.moves;const bonus=Math.max(0,20-(p.moves-6)*2);addXP('mem',bonus);
        return later(()=>finish('Memory pairs',p.moves+' moves',[bonus?`Efficiency bonus +${bonus}`:'Try for 12 moves or fewer next time',`Best: ${S.best.pairs} moves`]),700)}}
    else{p.lock=true;later(()=>{p.up=[];p.lock=false;drawPairs()},900)}}
  drawPairs()}

/* ---- proverb builder ---- */
function runProverb(onDone){openSheet('Proverb builder',onDone);const idx=P.map((p,i)=>[(S.seen['p'+i]||0)+Math.random()*.9,i]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);G.pv={idx,r:0,ok:0};newProv()}
function newProv(){const g=G.pv;const p=P[g.idx[g.r]];const words=p[0].split(' ');let order=shuffle(words.map((w,k)=>k));if(order.every((v,k)=>v===k))order=order.reverse();g.words=words;g.order=order;g.built=[];g.checked=false;drawProv()}
function drawProv(){const g=G.pv;const p=P[g.idx[g.r]];
  body(`${pbar(g.r,3)}<p class="muted small">Round ${g.r+1} of 3 · Build the proverb</p><div class="qtext">${esc(p[1])}</div>
   <div class="slot fa">${g.built.map((k,j)=>`<button class="lt fa" data-act="unpv" data-j="${j}">${esc(g.words[k])}</button>`).join('')||'<span class="muted small" style="direction:ltr">Tap the words in order (right to left)</span>'}</div>
   <div class="tilesrow" style="direction:rtl">${g.order.map(k=>`<button class="lt fa${g.built.includes(k)?' used':''}" data-act="pv" data-k="${k}">${esc(g.words[k])}</button>`).join('')}</div><div id="after"></div>`)}
function onPv(k){const g=G.pv;if(g.checked)return;g.built.push(k);drawProv();if(g.built.length===g.words.length)checkProv()}
function checkProv(){const g=G.pv;g.checked=true;const p=P[g.idx[g.r]];const ok=g.built.map(k=>g.words[k]).join(' ')===p[0];const id='p'+g.idx[g.r];
  S.seen[id]=(S.seen[id]||0)+1;emit('fa');
  if(ok){g.ok++;G.combo++;addXP('fa',14*mult());emit('ok')}else{G.combo=0;addXP('fa',3);deckAdd({id,t:'fa',q:p[1],a:p[0],optfa:true,x:''},p[1],p[0])}
  head();$('#after').innerHTML=`<div class="explain"><div class="verdict ${ok?'ok':'bad'}">${ok?pickPraise():'Close. Here it is:'}</div><div class="fa" style="font-size:1.2rem">${esc(p[0])}</div>
   <button class="btn primary" data-act="nextpv">${g.r<2?'Next →':'See score'}</button></div>`}
function nextPv(){const g=G.pv;g.r++;if(g.r<3)return newProv();finish('Proverbs',`${g.ok}/3`,['Proverbs make your Persian sound native. Try one in conversation this week.'])}

/* ---- digit span ---- */
function runDigits(onDone){openSheet('Digit span',onDone);G.d={trial:0,ok:0};emit('mem');digitTrial()}
function digitTrial(){const g=G.d;const n=S.span;let s='';for(let i=0;i<n;i++)s+=Math.floor(Math.random()*10);g.s=s;
  body(`${pbar(g.trial,3)}<p class="muted small">Trial ${g.trial+1} of 3 · ${n} digits. Tip: chunk them in threes.</p><div class="digits">${s.replace(/(\d{3})(?=\d)/g,'$1 ')}</div>`);
  later(()=>{body(`${pbar(g.trial,3)}<label for="dg">Type the ${n} digits<input type="text" id="dg" inputmode="numeric" autocomplete="off" style="text-align:center;font-size:1.5rem;letter-spacing:.2em"></label><button class="btn primary wide" data-act="chkdig">Check</button>`);const i=$('#dg');if(i)i.focus()},n*650+900)}
function checkDigits(){const g=G.d;const v=($('#dg').value||'').replace(/\D/g,'');const ok=v===g.s;
  if(ok){g.ok++;addXP('mem',8+S.span);if(S.span>S.best.span)S.best.span=S.span;S.span++}else S.span=Math.max(4,S.span-1);
  body(`<div class="digits" style="font-size:1.6rem">${g.s}</div><div class="verdict ${ok?'ok':'bad'}" style="text-align:center">${ok?'Correct. Next adds a digit.':'Not quite. Next is one shorter.'}</div><button class="btn primary wide" data-act="nextdig">${g.trial<2?'Next trial':'See score'}</button>`)}
function nextDigit(){const g=G.d;g.trial++;if(g.trial<3)return digitTrial();finish('Digit span',`${g.ok}/3`,[`${g.ok}/3 correct`,`Personal best: ${S.best.span||'–'} digits`])}

/* ---- grid sequence (Corsi) ---- */
function runCorsi(onDone){openSheet('Grid sequence',onDone);G.k={trial:0,ok:0};emit('mem');corsiTrial()}
function corsiTrial(){const g=G.k;const L=S.corsiL;const seq=[];while(seq.length<L){const r=Math.floor(Math.random()*9);if(r!==seq[seq.length-1])seq.push(r)}g.seq=seq;g.pos=0;g.input=false;
  body(`${pbar(g.trial,3)}<p class="muted small">Trial ${g.trial+1} of 3 · Watch ${L} squares light up, then tap them in the same order.</p><div class="corsi">${Array.from({length:9},(_,i)=>`<button data-act="cs" data-i="${i}" aria-label="square ${i+1}"></button>`).join('')}</div><p class="small muted" id="cmsg" style="text-align:center">Watch…</p>`);
  const btns=()=>document.querySelectorAll('.corsi button');
  seq.forEach((s,j)=>{later(()=>{const b=btns()[s];if(b)b.classList.add('lit')},700+j*750);later(()=>{const b=btns()[s];if(b)b.classList.remove('lit')},700+j*750+500)});
  later(()=>{g.input=true;const m=$('#cmsg');if(m)m.textContent='Your turn'},700+L*750)}
function onCorsi(i){const g=G.k;if(!g.input)return;const b=document.querySelectorAll('.corsi button')[i];
  if(i===g.seq[g.pos]){b.classList.add('tap');later(()=>b.classList.remove('tap'),250);g.pos++;
    if(g.pos===g.seq.length){g.input=false;g.ok++;addXP('mem',8+S.corsiL*2);if(S.corsiL>S.best.corsi)S.best.corsi=S.corsiL;S.corsiL++;$('#cmsg').textContent='Correct!';later(nextCorsi,800)}}
  else{g.input=false;b.classList.add('no');S.corsiL=Math.max(3,S.corsiL-1);$('#cmsg').textContent='Missed it. Next one is shorter.';later(nextCorsi,1100)}}
function nextCorsi(){const g=G.k;g.trial++;if(g.trial<3)return corsiTrial();finish('Grid sequence',`${g.ok}/3`,[`Personal best: ${S.best.corsi||'–'} squares`,'Spatial memory is the same skill memory palaces use.'])}

/* ---- anagram ---- */
function runAnagram(n,onDone){openSheet('Tech anagram',onDone);const idx=AN.map((a,i)=>[(S.seen['an'+i]||0)+Math.random()*.9+(on(a[2])?0:99),i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);G.a={idx,r:0,ok:0,n};newAn()}
function newAn(){const g=G.a;const w=AN[g.idx[g.r]][0];let L=shuffle(w.split('').map((c,k)=>k));if(L.map(k=>w[k]).join('')===w)L=L.reverse();g.letters=L;g.built=[];g.done=false;drawAn()}
function drawAn(){const g=G.a;const a=AN[g.idx[g.r]];
  body(`${pbar(g.r,g.n)}<p class="muted small">Round ${g.r+1} of ${g.n} · Unscramble</p><div class="qtext">${esc(a[1])}</div>
   <div class="slot">${g.built.map((k,j)=>`<button class="lt" data-act="unan" data-j="${j}">${a[0][k]}</button>`).join('')||'<span class="muted small">Tap letters</span>'}</div>
   <div class="tilesrow">${g.letters.map(k=>`<button class="lt${g.built.includes(k)?' used':''}" data-act="an" data-k="${k}">${a[0][k]}</button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="btn sm ghost" data-act="anhint">Hint (first letter)</button><button class="btn sm ghost" data-act="anskip">Reveal</button></div><div id="after"></div>`)}
function onAn(k){const g=G.a;if(g.done)return;g.built.push(k);drawAn();const a=AN[g.idx[g.r]];if(g.built.length===a[0].length){const ok=g.built.map(x=>a[0][x]).join('')===a[0];if(ok)anDone(true);else{const s=$('.slot');s.classList.add('shake');later(()=>{g.built=[];drawAn()},500)}}}
function anDone(ok){const g=G.a;g.done=true;const a=AN[g.idx[g.r]];S.seen['an'+g.idx[g.r]]=(S.seen['an'+g.idx[g.r]]||0)+1;
  if(ok){g.ok++;G.combo++;addXP(a[2],(g.hint?8:12)*mult());emit('ok');if(a[2]==='arch')emit('ok_arch')}else{G.combo=0}head();g.hint=false;
  $('#after').innerHTML=`<div class="explain"><div class="verdict ${ok?'ok':'bad'}">${ok?pickPraise():'It was:'} <b>${a[0]}</b></div><button class="btn primary" data-act="nextan">${g.r<g.n-1?'Next →':'See score'}</button></div>`}
function nextAn(){const g=G.a;g.r++;if(g.r<g.n)return newAn();finish('Anagrams',`${g.ok}/${g.n}`,['Vocabulary is half of architecture conversations.'])}

/* ---- estimation ---- */
function runEstimate(onDone){openSheet('Estimate it',onDone);const idx=E.map((e,i)=>[(S.seen['e'+i]||0)+Math.random()*.9+(e[4]==='know'||on(e[4])?0:99),i]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);G.e={idx,r:0,pts:0};drawEst()}
function drawEst(){const g=G.e;const e=E[g.idx[g.r]];body(`${pbar(g.r,3)}<p class="muted small">Round ${g.r+1} of 3 · Fermi estimate. Within 25% = bullseye.</p><div class="qtext">${esc(e[0])}</div>
 <label for="est">Your estimate (${esc(e[2])})<input type="text" id="est" inputmode="decimal" autocomplete="off" placeholder="e.g. 1200 or 1.2k or 3m"></label><button class="btn primary wide" data-act="chkest">Lock it in</button><div id="after"></div>`);const i=$('#est');if(i)i.focus()}
function num(v){v=String(v).trim().toLowerCase().replace(/,/g,'');const m=v.match(/^([\d.]+)\s*(k|m|bn|b)?/);if(!m)return NaN;let n=parseFloat(m[1]);if(m[2]==='k')n*=1e3;if(m[2]==='m')n*=1e6;if(m[2]==='b'||m[2]==='bn')n*=1e9;return n}
function checkEst(){const g=G.e;if(g.locked)return;const e=E[g.idx[g.r]];const v=num($('#est').value);if(!(v>0)){$('#est').focus();return}g.locked=true;
  const r=Math.max(v/e[1],e[1]/v);const pts=r<=1.25?20:r<=1.5?14:r<=2?10:r<=5?5:2;g.pts+=pts;addXP(e[4],pts);if(r<=1.25)emit('est');S.seen['e'+g.idx[g.r]]=(S.seen['e'+g.idx[g.r]]||0)+1;
  const lab=r<=1.25?'🎯 Bullseye':r<=1.5?'Very close':r<=2?'Within 2×':r<=5?'Right ballpark':'Way off: worth remembering';
  $('#after').innerHTML=`<div class="explain"><div class="verdict ${r<=2?'ok':'bad'}">${lab} · +${pts} XP</div><p><b>${e[1].toLocaleString()} ${esc(e[2])}</b>. ${esc(e[3])}</p><button class="btn primary" data-act="nextest">${g.r<2?'Next →':'See score'}</button></div>`}
function nextEst(){const g=G.e;g.r++;g.locked=false;if(g.r<3)return drawEst();finish('Estimation',`${g.pts} pts`,['Fermi thinking: break big unknowns into parts you can guess.'])}

/* ---- breathing ---- */
const BREATH={box:{n:'Box 4-4-4-4',ph:[['Breathe in',4,1],['Hold',4,1],['Breathe out',4,.6],['Hold',4,.6]]},calm:{n:'Calm 4-6',ph:[['Breathe in',4,1],['Breathe out',6,.6]]}};
function runBreathe(onDone,mins=2){openSheet('Arrive calm',onDone);G.b={mode:'calm',mins,on:false};drawBreathSetup()}
function drawBreathSetup(){const b=G.b;body(`<p class="muted">Eyes open is fine on a train. Long, slow out-breaths tell your body the workday is over.</p>
 <div class="row"><div class="seg" role="group" aria-label="Pattern">${Object.keys(BREATH).map(k=>`<button aria-pressed="${b.mode===k}" data-act="bmode" data-v="${k}">${BREATH[k].n}</button>`).join('')}</div>
 <div class="seg" role="group" aria-label="Minutes">${[1,2,3].map(m=>`<button aria-pressed="${b.mins===m}" data-act="bmin" data-v="${m}">${m} min</button>`).join('')}</div></div>
 <div class="breath" id="bc"><b>Ready</b></div><button class="btn primary wide" data-act="bstart">Start</button>`)}
function startBreath(){const b=G.b;b.on=true;const P=BREATH[b.mode].ph;let left=b.mins*60,pi=0,pl=P[0][1];
  body(`<div class="breath" id="bc"><b id="bl">${P[0][0]}</b></div><p class="small muted" style="text-align:center" id="bt"></p><button class="btn ghost" data-act="bend">Finish early</button>`);
  const set=()=>{const c=$('#bc');if(!c)return;c.style.transitionDuration=P[pi][1]+'s';c.style.transform='scale('+P[pi][2]+')';$('#bl').textContent=P[pi][0]};
  later(set,50);
  const tick=()=>{if(!G||!G.b||!G.b.on)return;left--;pl--;if(pl<=0){pi=(pi+1)%P.length;pl=P[pi][1];set()}const t=$('#bt');if(t)t.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' left';
    if(left<=0)return endBreath(true);later(tick,1000)};later(tick,1000)}
function endBreath(full){const b=G.b;if(!b.on)return;b.on=false;S.stats.breath++;emit('calm');addXP('calm',full?10*b.mins:5);finish('Breathing','🌊',[full?'Nicely done. Notice how your shoulders feel.':'Every breath counts.'])}

/* ---- talking point ---- */
function runTalk(onDone){openSheet('Talking point',onDone);G.t={i:nextTalk(),n:0};drawTalk()}
function nextTalk(){const not=F.map((_,i)=>i).filter(i=>!S.talk.includes(i)&&!(G&&G.t&&G.t.i===i));const pool=not.length?not:F.map((_,i)=>i);return pool[hash(today()+(G&&G.t?G.t.n:0))%pool.length]}
function drawTalk(){const g=G.t;const f=F[g.i];const saved=S.talk.includes(g.i);
  body(`<div class="fact"><div class="eyebrow" style="color:var(--gold)">Tell someone today</div><h2>${esc(f[0])}</h2><p>${esc(f[1])}</p><p class="hook">${esc(f[2])}</p></div>
  <div class="row"><button class="btn gold" data-act="savetalk" ${saved?'disabled':''}>${saved?'Saved ✓':'Save to my talking points'}</button>${moreBtn(f[0]+': '+f[1])}</div>
  <p class="small muted">Saving puts it in your deck so you can retell it from memory. Retelling is the best retention trick there is.</p>
  <div class="row"><button class="btn ghost" data-act="talknext">Another one</button><button class="btn primary" data-act="talkdone">Done</button></div>`)}

/* ---- deck review ---- */
function runReview(onDone,max=12){const due=dueList().slice(0,max);if(!due.length){if(onDone){return runQuiz('Quick warm-up',pickItems(['know','people','tech','sport','music'],3),{onDone})}toast('Nothing due right now');return}
  openSheet('Deck review',onDone);G.r={q:due,i:0,ok:0,show:false};drawCard()}
function drawCard(){const g=G.r;const c=S.deck[g.q[g.i]];if(!c)return gradeCard(true,true);const T=TOP[c.t]||TOP.know;
  body(`${pbar(g.i,g.q.length)}<div class="spread small"><span class="chip" style="color:${SK[T.sk].c};border-color:${SK[T.sk].c}66">${esc(T.n)}</span><span class="muted">${g.i+1} / ${g.q.length} · box ${c.box}</span></div>
   ${c.ffa?`<div class="bigfa">${esc(c.ffa)}</div>`:''}${c.f?`<div class="qtext">${esc(c.f)}</div>`:''}
   <p class="small muted">Say the answer in your head first, then reveal.</p>
   ${g.show?`<div class="explain"><div class="${c.bfa?'fa':''}" style="font-size:1.15rem;font-weight:700">${esc(c.b)}</div>${c.x?`<p class="small">${esc(c.x)}</p>`:''}</div>
   <div class="row" style="justify-content:center"><button class="btn" data-act="again">Again</button><button class="btn primary" data-act="got">Got it</button></div>`:`<button class="btn primary wide" data-act="reveal">Show answer</button>`}`)}
function gradeCard(ok,skip){const g=G.r;const id=g.q[g.i];const c=S.deck[id];
  if(c&&!skip){if(ok){c.box=Math.min(INT.length-1,c.box+1);c.due=addDays(today(),INT[c.box]);g.ok++;G.combo++;addXP('mem',6)}else{c.box=1;c.due=addDays(today(),1);G.combo=0;addXP('mem',2)}}
  g.i++;g.show=false;head();if(g.i<g.q.length)return drawCard();if(!dueList().length)emit('clear');
  finish('Deck review',`${g.ok}/${g.q.length}`,[dueList().length?`${dueList().length} still due`:'Deck clear for today ✓'])}

/* ---- Ask Claude: copy-paste helper, or the optional relay (see relay/README.md) ---- */
const CFG=window.CQ_CONFIG||{};
const relayOn=()=>!!(CFG.relayUrl&&/^https:\/\//.test(CFG.relayUrl));
function claudeLink(prompt){return 'https://claude.ai/new?q='+encodeURIComponent(prompt.slice(0,6000))}
async function relayAsk(prompt,max=900){const ctl=new AbortController();if(G)G.ctl=ctl;
  const r=await fetch(CFG.relayUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({passcode:D.relayPass||'',prompt,max_tokens:max}),signal:ctl.signal});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return String(j.text||'')}
function parseJSON(t){const s=t.indexOf('['),o=t.indexOf('{');let st=(s>=0&&(o<0||s<o))?s:o;if(st<0)throw new Error('no json');const end=Math.max(t.lastIndexOf(']'),t.lastIndexOf('}'));return JSON.parse(t.slice(st,end+1))}
function relayErr(e){const m=String(e&&e.message||'');return /passcode/i.test(m)?'The Claude passcode is missing or wrong. Add it in Me → Ask Claude.':/limit|429/i.test(m)?'This month’s Claude allowance is used up, or Claude is busy. Try later.':'Couldn’t reach Claude. Check your internet and try again.'}
/* Shows the copy-paste steps, or asks the relay directly when it is switched on. onText gets Claude's reply. */
function askClaude(prompt,intro,onText){
  if(relayOn()){body(`<div class="result"><div class="big">✦</div><p class="muted">Asking Claude…</p></div>`);
    relayAsk(prompt).then(t=>{if(G)onText(t)}).catch(e=>{if(!G||(e&&e.name==='AbortError'))return;body(`<p>${esc(relayErr(e))}</p><button class="btn" data-act="close">Close</button>`)});return}
  G.cp={prompt,onText};
  body(`<p class="muted">${esc(intro)}</p>
   <div class="panel"><h3>1 · Ask Claude</h3><p class="small muted">Opens the Claude app with the question filled in. If it opens empty, tap Copy and paste it there.</p>
    <div class="row"><a class="btn primary" href="${esc(claudeLink(prompt))}" target="_blank" rel="noopener">Open Claude ↗</a><button class="btn" data-act="cpcopy">Copy question</button></div></div>
   <div class="panel"><h3>2 · Paste the answer</h3><p class="small muted">In Claude, copy the whole reply, then paste it here.</p>
    <label for="cpin" class="sr">Claude’s answer</label><textarea id="cpin" placeholder="Paste Claude’s reply here"></textarea>
    <button class="btn primary wide" data-act="cpgo">Use this answer</button><p class="small" id="cpmsg" style="color:var(--warn)"></p></div>`)}
function moreBtn(q){const p=`In under 110 words, tell a curious adult more about this, with one vivid detail they could repeat in conversation. Stick to well-established facts.\n\n${q}`;
  return relayOn()?`<button class="btn ghost sm" data-act="more" data-q="${esc(q)}">Tell me more</button>`:`<a class="btn ghost sm" href="${esc(claudeLink(p))}" target="_blank" rel="noopener">Ask Claude ↗</a>`}
async function tellMore(q){if(!relayOn()||!G)return;const box=document.createElement('div');box.className='explain';box.innerHTML='<div class="eyebrow">Claude</div><div class="stream muted">Thinking…</div>';$('#gb').appendChild(box);box.scrollIntoView({block:'nearest',behavior:'smooth'});
  try{const t=await relayAsk(`In under 110 words, tell a curious adult more about this, with one vivid detail they could repeat in conversation. Plain text, no headings. Stick to well-established facts.\n\n${q}`,400);const el=box.querySelector('.stream');el.classList.remove('muted');el.textContent=t}
  catch(e){if(e&&e.name==='AbortError')return;box.querySelector('.stream').textContent=relayErr(e)}}

const FRESH={people:'people in the news, notable public figures, celebrities, entrepreneurs and Nobel laureates (stable facts only)',sport:'sport: football, tennis, F1, Olympics, records and history',tech:'technology and AI: companies, products, history, concepts',arch:'software and solution architecture for a senior tech lead: distributed systems, cloud, data, security, reliability, AI systems',music:'music: Persian classical and pop, Western classical, jazz, rock, film scores, theory',fa:'advanced Persian (Farsi) vocabulary, idioms and news language. Put the Persian in the question and English options, or vice versa',poet:'Persian poetry and poets, classical to modern (facts only, quote at most single famous classical lines)',know:'general knowledge and surprising fun facts that make good conversation: history, science, geography, language'};
function runFresh(topic,onDone){openSheet('Fresh pack · '+(TOP[topic]||TOP.know).n,onDone);
  const avoid=S.fresh.slice(-30).join(' | ');const lvlN=lvl(S.xp[(TOP[topic]||TOP.know).sk]||0,60).n;
  const prompt=`Write 6 multiple-choice quiz questions on ${FRESH[topic]||topic}, for a curious adult at difficulty ${Math.min(10,lvlN+2)} of 10. Prefer memorable facts that are useful in conversation. Use only well-established, verifiable facts; if a fact depends on a date, give the year. Avoid repeating: ${avoid||'none'}.
Reply with ONLY a JSON array of 6 objects, no other text: {"q": question, "a": correct answer, "o": [three plausible wrong answers], "x": one-sentence explanation with a fun detail}. Keep answers under 8 words.`;
  askClaude(prompt,'Get 6 brand-new questions written by Claude. It takes about a minute.',text=>{
    let arr;try{arr=parseJSON(text).filter(x=>x&&x.q&&x.a&&Array.isArray(x.o)&&x.o.length>=3).slice(0,6)}catch(e){arr=[]}
    if(arr.length<3){const m=$('#cpmsg');if(m)m.textContent='That doesn’t look like the full answer. Copy all of Claude’s reply and paste again.';else body(`<p>Claude’s answer didn’t come through properly. Try again.</p><button class="btn" data-act="close">Close</button>`);return}
    const items=arr.map(x=>({id:'cl'+hash(String(x.q)),t:topic==='fa'?'fa':topic,q:String(x.q),a:String(x.a),o:x.o.slice(0,3).map(String),x:String(x.x||'')}));
    S.fresh.push(...items.map(i=>i.q.slice(0,80)));S.fresh=S.fresh.slice(-60);emit('fresh');
    G.quiz={items,i:0,ok:0,ans:false};drawQ()})}
function runHeadline(){openSheet('Headline → card');G.plain=true;head();
  body(`<p class="muted">Paste or type a headline from your news app (English or Persian). Claude turns it into a memory card, a quiz question and a talking point.</p>
  <label for="hl">Headline or short note<textarea id="hl" placeholder="e.g. «Central bank holds interest rates at 4%»"></textarea></label>
  <button class="btn primary wide" data-act="hlgo">Next →</button>
  <details class="panel"><summary class="small" style="cursor:pointer;font-weight:600">No Claude? Save it as a simple card</summary><label for="hlb">What do you want to remember about it?<input type="text" id="hlb" autocomplete="off"></label><button class="btn" data-act="hlplain">Save card</button></details>`)}
function headlineGo(){const v=($('#hl').value||'').trim();if(!v)return;
  const prompt=`I read this news headline or note:\n"""${v.slice(0,1200)}"""\nHelp me remember it and talk about it. Use only what the text says plus widely known background; don't invent details or numbers. Stay neutral.
Reply with ONLY this JSON, no other text: {"title": short title, "summary": two plain sentences, "q": one quiz question about the key fact, "a": correct answer (under 8 words), "o": [three plausible wrong answers], "talk": one open question to start a conversation about it, "fa": [a useful Persian word from this topic, its English meaning]}`;
  G.hlText=v;askClaude(prompt,'Two quick steps with the Claude app, then your card is ready.',text=>{let j;try{j=parseJSON(text)}catch(e){j=null}
    if(!j||!j.q||!j.a||!Array.isArray(j.o)){const m=$('#cpmsg');if(m)m.textContent='That doesn’t look like the full answer. Copy all of Claude’s reply and paste again.';return}
    const id='hl'+hash(v);const it={id,t:'week',q:String(j.q),a:String(j.a),o:j.o.slice(0,3).map(String),x:String(j.summary||'')};
    S.deck[id]={f:it.q,ffa:'',b:it.a,bfa:false,x:it.x,t:'week',box:1,due:addDays(today(),1)};
    if(Array.isArray(j.fa)&&j.fa[0]){const wid='hf'+hash(String(j.fa[0]));S.deck[wid]=S.deck[wid]||{f:'',ffa:String(j.fa[0]),b:String(j.fa[1]||''),x:'From: '+String(j.title||''),t:'fa',box:1,due:addDays(today(),1)}}
    S.heads.unshift({d:today(),title:String(j.title||v.slice(0,60)),summary:String(j.summary||''),talk:String(j.talk||'')});S.heads=S.heads.slice(0,30);S.stats.heads++;addXP('people',15);addXP('social',5);emit('head');save();
    G.hl=it;body(`<div class="fact"><h3>${esc(j.title||'')}</h3><p>${esc(j.summary||'')}</p>${j.talk?`<p class="hook">${esc(j.talk)}</p>`:''}${Array.isArray(j.fa)&&j.fa[0]?`<p><span class="fa" style="font-size:1.15rem">${esc(j.fa[0])}</span> · ${esc(j.fa[1]||'')}</p>`:''}</div>
     <p class="small muted">Added to your deck (due tomorrow) and your talking points.</p><div class="row"><button class="btn primary" data-act="hlquiz">Quiz me now</button><button class="btn" data-act="hlnew">Another headline</button></div>`)})}

/* ================= rides ================= */
const STG={
 due:{n:'Warm-up recall',d:'Clear cards due today',ic:'↺',run:f=>runReview(f,10)},
 persian:{n:'Persian',need:'fa',d:'Words, idioms and proverbs',ic:'ف',run:f=>{const k=['match','faquiz','proverb','pairs'][diff(S.start,today())%4];if(k==='match')runMatch(f);else if(k==='faquiz')faQuiz(6,f);else if(k==='proverb')runProverb(f);else runPairs(f)}},
 brain:{n:'Brain quiz',d:'Quick-fire questions from your topics',ic:'?',run:f=>runQuiz('Brain quiz',pickItems(['people','sport','tech','music','know','week'],5),{onDone:f})},
 arch:{n:'Sharpen the saw',need:'arch',d:'Architecture quiz + anagram',ic:'⌘',run:f=>runQuiz('Sharpen the saw',pickItems(['arch'],3),{onDone:()=>runAnagram(2,f)})},
 talk:{n:'Talking point',d:'One story to share today',ic:'💬',run:f=>runTalk(f)},
 puzzle:{n:'Estimate it',d:'Three Fermi puzzles',ic:'≈',run:f=>runEstimate(f)},
 recall:{n:'Recall this morning',d:'Retrieve what you learnt today',ic:'↺',run:f=>{const L=shuffle(day().learned).slice(0,6);if(L.length>=3)runQuiz('Recall this morning',L,{onDone:f,recall:true});else runReview(f,8)}},
 memory:{n:'Memory challenge',d:'Digits, grids or pairs',ic:'◎',run:f=>{const k=diff(S.start,today())%(on('fa')?3:2);if(k===0)runDigits(f);else if(k===1)runCorsi(f);else runPairs(f)}},
 poem:{n:'Couplet duel',need:'poet',d:'Finish the line, name the poet',ic:'✿',run:f=>poemQuiz(3,f)},
 quiz2:{n:'Mixed quiz',d:'A bit of everything you follow',ic:'?',run:f=>runQuiz('Mixed quiz',pickItems(['sport','music','people','know'],5),{onDone:f})},
 breathe:{n:'Arrive calm',d:'Two minutes of slow breathing',ic:'~',run:f=>runBreathe(f,2)}};
const PLAN={am:{10:['persian','brain','talk'],20:['due','persian','brain','arch','talk'],30:['due','persian','brain','arch','talk','puzzle']},
            pm:{10:['recall','memory','breathe'],20:['recall','memory','poem','breathe'],30:['recall','memory','poem','quiz2','breathe']}};
function kind(){const D=day();if(D.kind)return D.kind;return new Date().getHours()<14?'am':'pm'}
function plan(k=kind()){const base=PLAN[k][S.len]||PLAN[k][20];const p=base.filter(id=>!STG[id].need||on(STG[id].need));
  for(const x of (k==='am'?['quiz2','puzzle','memory']:['quiz2','talk','puzzle'])){if(p.length>=base.length)break;if(p.includes(x))continue;const bi=p.indexOf('breathe');if(bi>=0)p.splice(bi,0,x);else p.push(x)}return p}
let rideMode=false;
function nextStage(k=kind()){return plan(k).find(id=>!day().rides[k][id])}
function runStage(id){const k=kind();STG[id].run(()=>completeStage(k,id))}
function completeStage(k,id){const D=day();D.rides[k][id]=true;const nx=nextStage(k);
  if(!nx&&!D.done[k]){D.done[k]=true;S.stats.rides++;if(D.done.am&&D.done.pm)emit('both');rideMode=false;save();return chest(k)}
  save();if(rideMode&&nx)return runStage(nx);rideMode=false;render()}
function chest(k){openSheet(k==='am'?'Morning ride complete':'Evening ride complete');const bonus=20+Math.floor(Math.random()*21);addXP('know',bonus);
  const f=F[Math.floor(Math.random()*F.length)];let fz='';if(S.freezes<2&&Math.random()<.12){S.freezes++;fz='<p style="color:var(--accent);font-weight:700">❄️ Lucky drop: a streak freeze</p>'}
  body(`<div class="result"><div class="big">🎁</div><h2>${k==='am'?'Great start to the day.':'You made it home sharper.'}</h2><p class="muted">Ride bonus</p><p style="color:var(--gold);font-weight:700;font-size:1.2rem">+${bonus} XP</p>${fz}
  <div class="fact" style="text-align:left;width:100%"><div class="eyebrow" style="color:var(--gold)">Bonus fact</div><b>${esc(f[0])}</b><p>${esc(f[1])}</p></div>
  <p class="muted small">Streak: ${streak()} day${streak()===1?'':'s'} 🔥</p><button class="btn primary wide" data-act="close">Done</button></div>`);save()}

/* ================= views ================= */
let view='ride';
function ring(v,max,size=46){const r=(size-6)/2,c=2*Math.PI*r,p=Math.min(1,v/max);return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${p>=1?'var(--gold)':'var(--accent)'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}" transform="rotate(-90 ${size/2} ${size/2})"/></svg>`}
function statsRow(){const L=lvl(totalXP(),120);const D=day();return `<div class="stats">
 <div class="stat"><b>🔥 ${streak()}</b><span>day streak${S.freezes?` · ❄️${S.freezes}`:''}</span></div>
 <div class="stat"><b>Lv ${L.n}</b><span>${esc(rank(L.n))}</span></div>
 <div class="stat ringwrap">${ring(D.xp,S.goal,40)}<div><b style="font-size:1.05rem">${D.xp}</b><span>/ ${S.goal} XP today</span></div></div>
 <div class="stat"><b>${dueList().length}</b><span>cards due</span></div></div>`}
function renderRide(){const k=kind();const D=day();const pl=plan(k);const nx=nextStage(k);const done=D.done[k];
  const dt=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'});
  const qs=todayQuests();
  return `<div class="top"><div class="spread"><div><div class="eyebrow">${esc(dt)}</div><h1>${k==='am'?'Morning ride':'Evening ride'}</h1></div>
   <div class="seg" role="group" aria-label="Ride"><button aria-pressed="${k==='am'}" data-act="kind" data-v="am">☀️ To work</button><button aria-pressed="${k==='pm'}" data-act="kind" data-v="pm">🌙 Home</button></div></div>
   ${statsRow()}</div>
  <section class="panel"><div class="spread"><h2>${done?'Ride complete ✓':k==='am'?'Learn on the way in':'Recall and unwind on the way home'}</h2>
   <div class="seg" role="group" aria-label="Ride length">${[10,20,30].map(m=>`<button aria-pressed="${S.len===m}" data-act="len" data-v="${m}">${m}m</button>`).join('')}</div></div>
   <div class="stages">${pl.map((id,i)=>{const s=STG[id];const dn=!!D.rides[k][id];return `<button class="stage${dn?' done':''}${id===nx?' next':''}" data-act="stage" data-id="${id}"><span class="num">${dn?'✓':i+1}</span><span class="t"><b>${esc(s.n)}</b><span>${esc(s.d)}</span></span><span class="muted">›</span></button>`}).join('')}</div>
   ${nx?`<button class="btn primary wide" data-act="startride">${pl.some(id=>D.rides[k][id])?'Continue ride →':'Start ride →'}</button>`:`<p class="muted small">${k==='am'?'See you on the way home. Your evening ride recalls what you learnt this morning.':'Great day. Tomorrow’s deck is ready.'}</p>`}
  </section>
  <section class="panel"><div class="spread"><h2>Today’s quests</h2><span class="small muted">+25 XP each</span></div>
   ${qs.map(q=>{const dn=!!D.q[q.id];const p=q.p?q.p(D.c):null;return `<div class="quest${dn?' done':''}"><span class="ck">${dn?'✓':''}</span><span class="qn" style="flex:1">${esc(q.n)}</span>${p&&!dn?`<span class="small muted">${Math.min(p[0],p[1])}/${p[1]}</span>`:''}</div>`}).join('')}
  </section>
  <p class="small muted" style="text-align:center">Saved on this phone · <a href="#me">back up or share</a></p>`}
function renderArcade(){const tq=t=>`<button class="tchip" data-act="quiz" data-t="${t}">${esc(TOP[t].n)}</button>`;
  const qt=['people','sport','music','tech','arch','know','poet','week'].filter(on);
  return `<div class="top"><div class="eyebrow">Play anything, any time</div><h1>Arcade</h1></div>
  <section class="panel"><h2>Quick quiz</h2><p class="small muted">Five questions. Misses go to your deck.</p><div class="chips"><button class="tchip" data-act="quiz" data-t="mix">🎲 Mixed</button>${qt.map(tq).join('')}</div></section>
  ${on('fa')||on('poet')?`<h2>Persian</h2><div class="tiles">
   ${on('fa')?tile('match','⚡','Word match','Race to pair 5 words')+tile('pairs','🃏','Memory pairs','Flip and match')+tile('faquiz','📖','Vocabulary','6 advanced words')+tile('proverb','🧩','Proverb builder','Order the words'):''}${on('poet')?tile('poem','🌹','Couplet duel','Finish the line'):''}</div>`:''}
  <h2>Memory &amp; puzzles</h2><div class="tiles">
   ${tile('digits','🔢','Digit span','Adaptive, now '+S.span)}${tile('corsi','🧭','Grid sequence','Spatial memory, now '+S.corsiL)}${on('tech')||on('arch')?tile('anagram','🔤','Tech anagram','Unscramble terms'):''}${tile('estimate','≈','Estimate it','Fermi puzzles')}</div>
  <h2>Talk &amp; calm</h2><div class="tiles">
   ${tile('talk','💬','Talking point','A story for today')}${tile('breathe','🌊','Breathe','1–3 minutes')}${tile('review','↺','Deck review',dueList().length+' due')}</div>
  <section class="panel"><div class="eyebrow">With Claude</div><h2>Always something new</h2>
   <p class="small muted">${relayOn()?'New questions and news cards written by Claude.':'Uses your Claude app: the question is filled in for you, and you paste Claude’s answer back.'} Fresh packs come from what Claude already knows, so they aren’t live news. For today’s news, use a headline.</p>
   <button class="btn primary" data-act="headline">📰 Headline → card</button>
   <div class="chips">${['people','sport','tech','arch','music','fa','poet','know'].filter(on).map(t=>`<button class="tchip" data-act="fresh" data-t="${t}">✦ ${esc(TOP[t].n)}</button>`).join('')}</div></section>`}
function tile(a,ic,n,d){return `<button class="tile" data-act="play" data-g="${a}"><span class="ic">${ic}</span><b>${esc(n)}</b><span>${esc(d)}</span></button>`}
let deckFilter='all';
function renderDeck(){const ids=Object.keys(S.deck);const due=dueList();const ts=[...new Set(ids.map(k=>S.deck[k].t))];
  const list=ids.filter(k=>deckFilter==='all'||S.deck[k].t===deckFilter).sort((a,b)=>S.deck[a].due<S.deck[b].due?-1:1).slice(0,80);
  return `<div class="top"><div class="eyebrow">Spaced repetition</div><h1>Your deck</h1>
   <p class="muted small">Misses, new Persian words, saved talking points and headlines come back at growing gaps (1, 2, 4, 8, 16, 35 days) so they stick.</p></div>
  <section class="panel"><div class="spread"><h2>${due.length} due today</h2><button class="btn primary" data-act="review" ${due.length?'':'disabled'}>Review now</button></div>
   <div class="small muted">${ids.length} cards · ${ids.filter(k=>S.deck[k].box>=5).length} mastered</div></section>
  ${S.talk.length||S.heads.length?`<section class="panel"><h2>Your talking points</h2><div class="list">${S.talk.map(i=>`<div class="item"><span class="f">${esc(F[i][0])}</span><span class="small muted">${esc(F[i][2])}</span></div>`).join('')}${S.heads.slice(0,8).map(h=>`<div class="item"><span class="f">📰 ${esc(h.title)}</span><span class="small muted">${esc(h.talk||h.summary)}</span></div>`).join('')}</div></section>`:''}
  <section class="panel"><h2>Add your own card</h2><label for="nf">Front (question, or a Persian word)<input type="text" id="nf" autocomplete="off"></label><label for="nb">Back<input type="text" id="nb" autocomplete="off"></label><button class="btn" data-act="addcard">Add card</button></section>
  <div class="chips"><button class="tchip" data-act="df" data-t="all" style="${deckFilter==='all'?'border-color:var(--accent)':''}">All</button>${ts.map(t=>`<button class="tchip" data-act="df" data-t="${t}" style="${deckFilter===t?'border-color:var(--accent)':''}">${esc((TOP[t]||{n:'Mine'}).n)}</button>`).join('')}</div>
  <div class="list">${list.map(k=>{const c=S.deck[k];return `<div class="item"><span class="f${c.ffa?' fa':''}">${esc(c.ffa||c.f)}</span><span class="small${c.bfa?' fa':''}">${esc(c.b)}</span><span class="small muted" style="direction:ltr">box ${c.box} · due ${c.due<=today()?'today':esc(c.due)}</span></div>`}).join('')||'<p class="muted">Your deck fills up as you play.</p>'}</div>`}
function renderProgress(){const T=totalXP();const L=lvl(T,120);const acc=S.stats.ans?Math.round(S.stats.ok/S.stats.ans*100):0;
  const heat=[];const t=today();const mon=addDays(t,-((dow(t)+6)%7));const start=addDays(mon,-77);for(let i=0;i<84;i++){const d=addDays(start,i);if(d>t){heat.push('<i style="visibility:hidden"></i>');continue}const x=S.days[d]?S.days[d].xp:0;const cls=S.frozen[d]?'fz':x>=200?'l4':x>=120?'l3':x>=60?'l2':x>0?'l1':isRest(d)?'rest':'';heat.push(`<i class="${cls}" title="${d}: ${x} XP"></i>`)}
  const wk=[];for(let i=6;i>=0;i--){const d=addDays(t,-i);wk.push(S.days[d]?S.days[d].xp:0)}const mx=Math.max(S.goal,...wk);
  return `<div class="top"><div class="eyebrow">Level ${L.n} · ${esc(rank(L.n))}</div><h1>${T.toLocaleString()} XP</h1>
   <div class="pbar" style="height:8px"><i style="width:${Math.round(L.pct*100)}%;background:var(--gold)"></i></div><p class="small muted">${L.need} XP to level ${L.n+1}${RANKS.find(r=>r[0]>L.n)?` · next rank: ${esc(RANKS.find(r=>r[0]>L.n)[1])} at level ${RANKS.find(r=>r[0]>L.n)[0]}`:''}</p>
   <div class="stats"><div class="stat"><b>🔥 ${streak()}</b><span>streak · best ${S.bestStreak}</span></div><div class="stat"><b>${acc}%</b><span>accuracy</span></div><div class="stat"><b>${S.stats.rides}</b><span>rides</span></div><div class="stat"><b>${Object.keys(S.badges).length}/${BADGES.length}</b><span>badges</span></div></div></div>
  <section class="panel"><h2>Skills</h2>${Object.keys(SK).map(k=>{const v=S.xp[k]||0;const l=lvl(v,60);return `<div class="skill"><div class="spread"><span>${esc(SK[k].n)}</span><span class="small muted">Lv ${l.n} · ${v} XP</span></div><div class="pbar"><i style="width:${Math.round(l.pct*100)}%;background:${SK[k].c}"></i></div></div>`}).join('')}</section>
  <section class="panel"><h2>Last 7 days</h2><div style="display:flex;gap:6px;align-items:flex-end;height:90px">${wk.map((v,i)=>`<div style="flex:1;display:grid;gap:4px;justify-items:center"><div style="width:100%;height:${Math.round(v/mx*70)+2}px;background:${v>=S.goal?'var(--gold)':'var(--accent)'};border-radius:4px"></div><span class="small muted">${'SMTWTFS'[dow(addDays(t,i-6))]}</span></div>`).join('')}</div>
   <div class="spread small"><span class="muted">Daily goal</span><div class="seg" role="group" aria-label="Daily goal">${[100,150,250].map(g=>`<button aria-pressed="${S.goal===g}" data-act="goal" data-v="${g}">${g}</button>`).join('')}</div></div></section>
  <section class="panel"><h2>12 weeks</h2><div class="heat">${heat.join('')}</div><label class="row small" style="font-weight:500"><input type="checkbox" id="restwk" ${S.rest?'checked':''}> Weekends don’t break my streak</label></section>
  <section class="panel"><h2>Badges</h2><div class="badges">${BADGES.map(b=>`<div class="badge${S.badges[b[0]]?' on':''}"><span class="ic">${b[1]}</span><b>${esc(b[2])}</b><span>${esc(b[3])}</span></div>`).join('')}</div></section>
  <section class="panel"><h2>Personal bests</h2><div class="small" style="display:grid;gap:4px">
   <div class="spread"><span>Digit span</span><b>${S.best.span||'–'}</b></div><div class="spread"><span>Grid sequence</span><b>${S.best.corsi||'–'}</b></div>
   <div class="spread"><span>Word match time</span><b>${S.best.match?S.best.match+'s':'–'}</b></div><div class="spread"><span>Memory pairs</span><b>${S.best.pairs?S.best.pairs+' moves':'–'}</b></div>
   <div class="spread"><span>Longest answer streak</span><b>${S.best.combo||'–'}</b></div><div class="spread"><span>Persian words met</span><b>${W.filter((_,i)=>S.seen['w'+i]||S.seen['wr'+i]).length}/${W.length}</b></div></div></section>`}
function render(){if(!S)return;const v={ride:renderRide,arcade:renderArcade,deck:renderDeck,progress:renderProgress,me:renderMe}[view]||renderRide;$('#app').innerHTML=v();renderTop();document.querySelectorAll('nav.tabs a').forEach(a=>a.setAttribute('aria-current',a.dataset.tab===view?'page':'false'))}

/* ================= people, setup, PIN, backup, install, share ================= */
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let deferredPrompt=null;
function srcUrl(){const m=location.hostname.match(/^([^.]+)\.github\.io$/);if(!m)return 'https://github.com/';const repo=location.pathname.split('/').filter(Boolean)[0];return 'https://github.com/'+m[1]+'/'+(repo&&!/\.html$/.test(repo)?repo:m[1]+'.github.io')}
function appUrl(){return location.href.replace(/[?#].*$/,'').replace(/index\.html$/,'')}
function initials(n){n=String(n||'?').trim();return (n.split(/\s+/).map(w=>w[0]).join('').slice(0,2)||'?').toUpperCase()}
function avatar(name,color,cls=''){return `<span class="av ${cls}" style="background:${esc(color||COLORS[0])}">${esc(initials(name))}</span>`}
function layer(h){const el=$('#layer');el.hidden=false;el.innerHTML=`<div class="layer-in">${h}</div>`;el.scrollTop=0}
function hideLayer(){$('#layer').hidden=true;$('#layer').innerHTML=''}
function renderTop(){const el=$('#top');if(!S){el.innerHTML='';return}
  el.innerHTML=`<button class="who" data-act="gome" aria-label="Me and settings">${avatar(S.name,S.color)}<span>${esc(S.name||'Me')}</span></button><span style="flex:1"></span><span class="xchip">🔥 ${streak()}</span><span class="xchip">Lv ${lvl(totalXP(),120).n}</span>`}

function installBlock(){if(isStandalone())return '';
  if(deferredPrompt)return `<button class="btn primary wide" data-act="install">📲 Install the app on this phone</button>`;
  if(isIOS())return `<div class="panel"><h3>📲 Put it on your Home Screen</h3><ol class="small" style="margin:0;padding-inline-start:20px;display:grid;gap:4px"><li>Tap <b>Share</b> in Safari (on newer iPhones, tap <b>⋯</b> next to the address bar first).</li><li>Choose <b>Add to Home Screen</b>, keep <b>Open as Web App</b> on, and tap <b>Add</b>.</li><li>Open Commute Quest from its new icon and set up there. iPhone keeps Safari and the installed app apart.</li></ol></div>`;
  return `<p class="small muted">To install: open your browser menu (⋮) and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`}

/* setup for a new person */
let OB=null;
function newPerson(){OB={step:D.welcomed?1:0,name:'',color:COLORS[D.profiles.length%COLORS.length],topics:ALLTOPICS.slice(),len:20,rest:true,goal:150};renderOB()}
function renderOB(){const o=OB;const back=o.step>(D.welcomed?1:0)?`<button class="btn ghost" data-act="obback">← Back</button>`:(D.profiles.length?`<button class="btn ghost" data-act="obcancel">Cancel</button>`:'<span></span>');
  if(o.step===0)return layer(`<img src="icons/icon-192.png" alt="" width="84" height="84" style="border-radius:22px"><div class="eyebrow">Free · no sign-up · works offline</div><h1>Commute Quest</h1>
   <p>Turn your commute into a daily game: quizzes, puzzles, memory challenges, Persian words and poems, fun facts to share, and two minutes of calm on the way home.</p>
   <ul class="small" style="margin:0;padding-inline-start:20px;display:grid;gap:4px"><li>Learn on the way in, recall on the way home.</li><li>Spaced repetition brings back what you miss, so it sticks.</li><li>Streaks, levels, quests and badges keep it fun.</li></ul>
   ${installBlock()}<button class="btn ${isStandalone()||!deferredPrompt?'primary':''} wide" data-act="obnext">Get started</button>
   <button class="btn ghost" data-act="restore">Restore from a backup</button>`);
  if(o.step===1)return layer(`<div class="spread">${back}<span class="small muted">1 of 3</span></div><h1>What should we call you?</h1>
   <label for="obname">Your name<input type="text" id="obname" value="${esc(o.name)}" autocomplete="given-name" maxlength="24"></label>
   <div><p class="small muted">Pick a colour</p><div class="row">${COLORS.map(c=>`<button class="swatch${o.color===c?' on':''}" style="background:${c}" data-act="obcolor" data-v="${c}" aria-label="colour ${c}"></button>`).join('')}</div></div>
   <button class="btn primary wide" data-act="obnext">Next →</button>`);
  if(o.step===2)return layer(`<div class="spread">${back}<span class="small muted">2 of 3</span></div><h1>What do you want to get better at?</h1><p class="muted small">Memory games, talking points and calm are always on. You can change these any time in Me.</p>
   <div class="topicgrid">${ALLTOPICS.map(t=>`<button class="topic${o.topics.includes(t)?' on':''}" data-act="obtopic" data-v="${t}" aria-pressed="${o.topics.includes(t)}"><b>${esc(SK[t].n)}</b><span>${esc(TOPICHELP[t])}</span></button>`).join('')}</div>
   <p class="small" id="obmsg" style="color:var(--warn)"></p><button class="btn primary wide" data-act="obnext">Next →</button>`);
  return layer(`<div class="spread">${back}<span class="small muted">3 of 3</span></div><h1>Your commute</h1>
   <div><p class="small muted">How long is each ride, roughly?</p><div class="seg" role="group" aria-label="Ride length">${[10,20,30].map(m=>`<button aria-pressed="${o.len===m}" data-act="oblen" data-v="${m}">${m} min</button>`).join('')}</div></div>
   <div><p class="small muted">Daily XP goal</p><div class="seg" role="group" aria-label="Daily goal">${[[100,'Easy'],[150,'Steady'],[250,'Keen']].map(g=>`<button aria-pressed="${o.goal===g[0]}" data-act="obgoal" data-v="${g[0]}">${g[1]}</button>`).join('')}</div></div>
   <label class="row" style="font-weight:500"><input type="checkbox" id="obrest" ${o.rest?'checked':''}> Weekends don’t break my streak</label>
   <button class="btn primary wide" data-act="obdone">Start my first ride →</button>`)}
const TOPICHELP={fa:'Advanced words, idioms, proverbs',poet:'Hafez, Saadi, Rumi and more',music:'Persian and world music',people:'Notable people and the news',sport:'Records, legends, big events',tech:'AI, computing and its history',arch:'Software architecture for tech leads',know:'Fun facts, history, science'};
function obCreate(){const o=OB;const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  S=norm({name:o.name.trim()||'Me',color:o.color,topics:o.topics,len:o.len,rest:o.rest,goal:o.goal},id);
  D.profiles.push({id,name:S.name,color:S.color});D.last=id;D.welcomed=true;saveDevice();save();OB=null;hideLayer();location.hash='#ride';route();toast('Welcome aboard, '+S.name+'!')}

/* picker + PIN */
function showPicker(){S=null;renderTop();layer(`<img src="icons/icon-192.png" alt="" width="64" height="64" style="border-radius:18px"><h1>Who’s riding?</h1>
  <div class="people">${D.profiles.map(p=>`<button class="person" data-act="pickp" data-id="${esc(p.id)}">${avatar(p.name,p.color,'lg')}<span>${esc(p.name||'?')}</span>${p.pin?'<span class="small muted">🔒</span>':''}</button>`).join('')}
  <button class="person add" data-act="newperson"><span class="av lg" style="background:var(--panel2);color:var(--text)">+</span><span>Add a person</span></button></div>
  <button class="btn ghost" data-act="restore">Restore from a backup</button>`)}
let PIN={id:null,buf:'',mode:'enter',first:''};
const hashPin=(pin,id)=>{let h=5381;const s=pin+'|'+id;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)};
function pinPad(id,mode){PIN={id,buf:'',mode,first:''};renderPin()}
function renderPin(msg=''){const m=D.profiles.find(p=>p.id===PIN.id)||{};const title=PIN.mode==='enter'?'Enter your PIN':PIN.mode==='set1'?'Choose a 4-digit PIN':'Type it again';
  const el=$('#pinlayer');el.hidden=false;el.innerHTML=`<div class="layer-in" style="align-items:center;text-align:center">${avatar(m.name,m.color,'lg')}<h1>${title}</h1><div class="pindots">${[0,1,2,3].map(i=>`<i class="${i<PIN.buf.length?'on':''}"></i>`).join('')}</div><p class="small" style="color:var(--warn);min-height:1.5em">${esc(msg)}</p>
   <div class="pinpad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="pin" data-v="${n}">${n}</button>`).join('')}<button data-act="pincancel" aria-label="Cancel">✕</button><button data-act="pin" data-v="0">0</button><button data-act="pinback" aria-label="Delete">⌫</button></div></div>`}
function pinPress(v){if(PIN.buf.length>=4)return;PIN.buf+=v;renderPin();if(PIN.buf.length<4)return;const m=D.profiles.find(p=>p.id===PIN.id);
  if(PIN.mode==='enter'){if(m&&m.pin===hashPin(PIN.buf,PIN.id)){$('#pinlayer').hidden=true;openProfile(PIN.id,true)}else{PIN.buf='';renderPin('That PIN is not right. Try again.')}}
  else if(PIN.mode==='set1'){PIN.first=PIN.buf;PIN.buf='';PIN.mode='set2';renderPin()}
  else if(PIN.buf===PIN.first){m.pin=hashPin(PIN.buf,PIN.id);saveDevice();$('#pinlayer').hidden=true;toast('PIN saved');render()}
  else{PIN.buf='';PIN.mode='set1';renderPin('The PINs did not match. Start again.')}}
function openProfile(id,unlocked){const m=D.profiles.find(p=>p.id===id);if(!m)return showPicker();if(m.pin&&!unlocked)return pinPad(id,'enter');
  S=norm(readLS(pkey(id)),id);if(!S.name)S.name=m.name||'';if(!S.color)S.color=m.color;D.last=id;saveDevice();hideLayer();$('#pinlayer').hidden=true;applyFreeze();route()}

/* backup */
function backupCode(){return 'CQ1.'+btoa(unescape(encodeURIComponent(JSON.stringify({k:'commute-quest',v:1,state:S}))))}
function parseBackup(code){code=String(code||'').trim();const m=code.match(/CQ1\.([A-Za-z0-9+/=]+)/);if(!m)throw new Error('bad');const o=JSON.parse(decodeURIComponent(escape(atob(m[1]))));if(!o||o.k!=='commute-quest'||!o.state||!o.state.id)throw new Error('bad');return o}
function backupSheet(){openSheet('Your backup');G.plain=true;head();const code=backupCode();
  body(`<p class="small">Keep this somewhere safe, for example email it to yourself. To restore, open Commute Quest on any phone and choose <b>Restore from a backup</b>.</p>
  <textarea id="bkcode" readonly style="min-height:140px;font-size:.8rem;direction:ltr">${esc(code)}</textarea>
  <div class="row"><button class="btn primary" data-act="bkcopy">Copy</button><button class="btn" data-act="bkshare">Share or save as a file</button></div>`)}
function restoreSheet(){openSheet('Restore from a backup');G.plain=true;head();
  body(`<p class="small">Paste your backup code, or choose a backup file.</p><label for="rscode">Backup code<textarea id="rscode" style="direction:ltr"></textarea></label>
  <label for="rsfile">Or a backup file<input type="file" id="rsfile" accept=".txt,text/plain"></label><button class="btn primary wide" data-act="rsgo">Restore</button><p class="small" id="rsmsg" style="color:var(--warn)"></p>`)}
function restoreFrom(code){try{const o=parseBackup(code);const id=o.state.id;const st=norm(o.state,id);writeLS(pkey(id),st);let m=D.profiles.find(p=>p.id===id);if(!m){m={id};D.profiles.push(m)}m.name=st.name;m.color=st.color;D.welcomed=true;saveDevice();
    if(G){G.timers.forEach(clearTimeout)}G=null;$('#sheet').classList.remove('on');hideLayer();openProfile(id,true);toast('Restored. Welcome back!')}
  catch(e){const el=$('#rsmsg');if(el)el.textContent='That code does not look right. Check you copied all of it.'}}

/* share */
function qrSvg(){try{if(typeof qrcode!=='function'||location.protocol==='file:')return '';const q=qrcode(0,'M');q.addData(appUrl());q.make();return `<div class="qr">${q.createSvgTag({cellSize:6,margin:2,scalable:true})}</div><p class="small muted" style="text-align:center;word-break:break-all">${esc(appUrl())}</p>`}catch(e){return ''}}

/* Me view */
let delArm=false;
function renderMe(){const m=D.profiles.find(p=>p.id===S.id)||{};
  return `<div class="top"><div class="row">${avatar(S.name,S.color,'lg')}<div><div class="eyebrow">Me</div><h1>${esc(S.name||'Me')}</h1></div></div></div>
  <section class="panel"><h2>Profile</h2><label for="mename">Name<input type="text" id="mename" value="${esc(S.name)}" maxlength="24"></label>
   <div class="row">${COLORS.map(c=>`<button class="swatch${S.color===c?' on':''}" style="background:${c}" data-act="mecolor" data-v="${c}" aria-label="colour ${c}"></button>`).join('')}</div></section>
  <section class="panel"><h2>My topics</h2><p class="small muted">Rides, quizzes and quests use only these. Memory games, talking points and calm are always on.</p>
   <div class="topicgrid">${ALLTOPICS.map(t=>`<button class="topic${S.topics.includes(t)?' on':''}" data-act="metopic" data-v="${t}" aria-pressed="${S.topics.includes(t)}"><b>${esc(SK[t].n)}</b><span>${esc(TOPICHELP[t])}</span></button>`).join('')}</div></section>
  <section class="panel"><h2>My commute</h2><div class="spread"><span>Ride length</span><div class="seg" role="group" aria-label="Ride length">${[10,20,30].map(x=>`<button aria-pressed="${S.len===x}" data-act="len" data-v="${x}">${x}m</button>`).join('')}</div></div>
   <div class="spread"><span>Daily goal</span><div class="seg" role="group" aria-label="Daily goal">${[100,150,250].map(g=>`<button aria-pressed="${S.goal===g}" data-act="goal" data-v="${g}">${g}</button>`).join('')}</div></div>
   <label class="row" style="font-weight:500"><input type="checkbox" id="restwk" ${S.rest?'checked':''}> Weekends don’t break my streak</label></section>
  <section class="panel"><h2>People on this phone</h2><p class="small">Everything stays on this phone. Each person has their own topics, deck and progress. A PIN stops others opening your profile by mistake.</p>
   <div class="row"><button class="btn" data-act="switch">Switch person</button><button class="btn" data-act="newperson">Add a person</button>${m.pin?`<button class="btn" data-act="pinoff">Remove my PIN</button>`:`<button class="btn" data-act="pinset">🔒 Add a PIN</button>`}</div>
   <h3>Backup</h3><p class="small muted">Save a backup code to move to a new phone or keep your progress safe.</p>
   <div class="row"><button class="btn" data-act="backup">Save a backup</button><button class="btn" data-act="restore">Restore from a backup</button></div></section>
  ${isStandalone()?'':`<section class="panel"><h2>Install</h2>${installBlock()}</section>`}
  <section class="panel"><h2>Share the app</h2><p class="small">Friends and family scan this code or open the link. Each person sets up their own topics on their own phone.</p>${qrSvg()}
   <div class="row"><button class="btn primary" data-act="shareapp">Share the link</button><a class="btn" href="poster.html" target="_blank" rel="noopener">Printable poster</a></div></section>
  ${relayOn()?`<section class="panel"><h2>Ask Claude</h2><p class="small muted">This copy of the app can ask Claude directly. Enter the family passcode you were given.</p><label for="rpass">Passcode<input type="text" id="rpass" value="${esc(D.relayPass||'')}" autocomplete="off"></label><button class="btn" data-act="rpsave">Save passcode</button></section>`:''}
  <section class="panel"><h2>Remove my profile</h2><p class="small muted">Deletes your progress from this phone. Make a backup first if you might want it back.</p>
   <button class="btn" data-act="delprofile" style="${delArm?'border-color:var(--warn);color:var(--warn)':''}">${delArm?'Tap again to delete for good':'Delete my profile'}</button></section>
  <p class="small muted" style="text-align:center">Commute Quest ${VERSION} · Free and open source · <a href="${esc(srcUrl())}" target="_blank" rel="noopener">source</a></p>`}

/* offline + updates */
function updateBanner(sw){const t=document.createElement('div');t.className='toast';t.style.pointerEvents='auto';t.innerHTML='A new version is ready <button class="btn sm" style="margin-inline-start:8px">Update</button>';t.querySelector('button').onclick=()=>sw.postMessage('skip');$('#toasts').appendChild(t)}
function registerSW(){if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
  navigator.serviceWorker.register('sw.js').then(reg=>{reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)updateBanner(nw)})})}).catch(()=>{});
  let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)return;reloading=true;location.reload()})}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;if(OB&&OB.step===0)renderOB();else if(S&&view==='me')render()});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;toast('Installed. Open it from your Home Screen.');if(OB)renderOB();else if(S)render()});

/* ================= events ================= */
const PLAY={match:()=>runMatch(),pairs:()=>runPairs(),faquiz:()=>faQuiz(6),proverb:()=>runProverb(),poem:()=>poemQuiz(3),digits:()=>runDigits(),corsi:()=>runCorsi(),anagram:()=>runAnagram(4),estimate:()=>runEstimate(),talk:()=>runTalk(),breathe:()=>runBreathe(null,2),review:()=>runReview(null,20)};
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
  switch(a){
  case 'close':rideMode=false;return closeSheet();
  case 'cont':{const f=G&&G.onDone;if(G){G.timers.forEach(clearTimeout)}G=null;$('#sheet').classList.remove('on');if(f)return f();save();return render()}
  case 'pick':return pickAns(+t.dataset.k);
  case 'nextq':return nextQ();
  case 'more':return tellMore(t.dataset.q);
  case 'mL':return onMatch('L',+t.dataset.i);
  case 'mR':return onMatch('R',+t.dataset.i);
  case 'flip':return onFlip(+t.dataset.k);
  case 'pv':return onPv(+t.dataset.k);
  case 'unpv':if(!G.pv.checked){G.pv.built.splice(+t.dataset.j,1);drawProv()}return;
  case 'nextpv':return nextPv();
  case 'chkdig':return checkDigits();
  case 'nextdig':return nextDigit();
  case 'cs':return onCorsi(+t.dataset.i);
  case 'an':return onAn(+t.dataset.k);
  case 'unan':if(!G.a.done){G.a.built.splice(+t.dataset.j,1);drawAn()}return;
  case 'anhint':{const g=G.a;if(g.done)return;const w=AN[g.idx[g.r]][0];g.hint=true;g.built=[g.letters.find(k=>w[k]===w[0])];return drawAn()}
  case 'anskip':return anDone(false);
  case 'nextan':return nextAn();
  case 'chkest':return checkEst();
  case 'nextest':return nextEst();
  case 'bmode':G.b.mode=t.dataset.v;return drawBreathSetup();
  case 'bmin':G.b.mins=+t.dataset.v;return drawBreathSetup();
  case 'bstart':return startBreath();
  case 'bend':return endBreath(false);
  case 'savetalk':{const i=G.t.i;if(!S.talk.includes(i)){S.talk.push(i);S.deck['tp'+i]={f:'Retell: '+F[i][0],ffa:'',b:F[i][1],x:F[i][2],t:'know',box:1,due:addDays(today(),1)};addXP('social',10);emit('talk');save()}return drawTalk()}
  case 'talknext':G.t.n++;G.t.i=nextTalk();addXP('social',2);return drawTalk();
  case 'talkdone':{const f=G.onDone;if(f){addXP('social',5);finish('Talking point','💬',['Try it on someone before tonight.'])}else closeSheet();return}
  case 'reveal':G.r.show=true;return drawCard();
  case 'got':return gradeCard(true);
  case 'again':return gradeCard(false);
  case 'headline':return runHeadline();
  case 'hlgo':return headlineGo();
  case 'hlquiz':{const it=G.hl;G.quiz={items:[it],i:0,ok:0,ans:false};return drawQ()}
  case 'hlnew':closeSheet();return runHeadline();
  case 'fresh':return runFresh(t.dataset.t);
  case 'quiz':{const tp=t.dataset.t;if(tp==='fa')return faQuiz(5);if(tp==='poet')return poemQuiz(3);return runQuiz('Quick quiz · '+(tp==='mix'?'Mixed':TOP[tp].n),pickItems(tp==='mix'?['people','sport','music','tech','arch','know','week','poet']:[tp],5))}
  case 'play':return PLAY[t.dataset.g]&&PLAY[t.dataset.g]();
  case 'stage':{const id=t.dataset.id;rideMode=false;return runStage(id)}
  case 'startride':{const nx=nextStage();if(nx){rideMode=true;runStage(nx)}return}
  case 'kind':day().kind=t.dataset.v;save();return render();
  case 'len':S.len=+t.dataset.v;save();return render();
  case 'goal':S.goal=+t.dataset.v;save();return render();
  case 'review':return runReview(null,20);
  case 'df':deckFilter=t.dataset.t;return render();
  case 'gome':location.hash='#me';return;
  case 'obnext':{const o=OB;if(o.step===0){D.welcomed=true;saveDevice()}if(o.step===1){o.name=($('#obname').value||'').trim();if(!o.name){$('#obname').focus();return}}
    if(o.step===2&&!o.topics.length){$('#obmsg').textContent='Pick at least one topic.';return}o.step++;return renderOB()}
  case 'obback':if(OB.step===1){const n=$('#obname');if(n)OB.name=n.value}OB.step--;return renderOB();
  case 'obcancel':OB=null;hideLayer();if(S)return render();return showPicker();
  case 'obcolor':{const n=$('#obname');if(n)OB.name=n.value;OB.color=t.dataset.v;return renderOB()}
  case 'obtopic':{const v=t.dataset.v,a=OB.topics;OB.topics=a.includes(v)?a.filter(x=>x!==v):a.concat(v);return renderOB()}
  case 'oblen':OB.len=+t.dataset.v;return renderOB();
  case 'obgoal':OB.goal=+t.dataset.v;return renderOB();
  case 'obdone':OB.rest=!!($('#obrest')||{}).checked;return obCreate();
  case 'install':if(deferredPrompt){const p=deferredPrompt;deferredPrompt=null;p.prompt();p.userChoice.finally(()=>{if(OB)renderOB();else render()})}return;
  case 'pickp':return openProfile(t.dataset.id);
  case 'newperson':return newPerson();
  case 'switch':save();return showPicker();
  case 'pin':return pinPress(t.dataset.v);
  case 'pinback':PIN.buf=PIN.buf.slice(0,-1);return renderPin();
  case 'pincancel':$('#pinlayer').hidden=true;if(!S)showPicker();return;
  case 'pinset':return pinPad(S.id,'set1');
  case 'pinoff':{const m=D.profiles.find(p=>p.id===S.id);if(m){delete m.pin;saveDevice()}toast('PIN removed');return render()}
  case 'backup':return backupSheet();
  case 'restore':return restoreSheet();
  case 'rsgo':{const f=$('#rsfile');if(f&&f.files&&f.files[0])f.files[0].text().then(restoreFrom);else restoreFrom(($('#rscode')||{}).value);return}
  case 'bkcopy':navigator.clipboard.writeText(backupCode()).then(()=>toast('Copied'),()=>{const ta=$('#bkcode');ta.select();try{document.execCommand('copy')}catch(x){}toast('Copied')});return;
  case 'bkshare':{const name='commute-quest-backup-'+today()+'.txt';const blob=new Blob([backupCode()],{type:'text/plain'});
    try{const file=new File([blob],name,{type:'text/plain'});if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:'Commute Quest backup'}).catch(()=>{});return}}catch(x){}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return}
  case 'shareapp':{const url=appUrl();const text='Turn your commute into a daily brain game: quizzes, puzzles, memory challenges and fun facts. Free, no sign-up.';
    if(navigator.share){navigator.share({title:'Commute Quest',text,url}).catch(()=>{});return}navigator.clipboard.writeText(url).then(()=>toast('Link copied'),()=>{});return}
  case 'mecolor':S.color=t.dataset.v;save();return render();
  case 'metopic':{const v=t.dataset.v;if(S.topics.includes(v)){if(S.topics.length===1){toast('Keep at least one topic');return}S.topics=S.topics.filter(x=>x!==v)}else S.topics.push(v);save();return render()}
  case 'rpsave':D.relayPass=($('#rpass').value||'').trim();saveDevice();toast('Passcode saved');return;
  case 'delprofile':{if(!delArm){delArm=true;return render()}const id=S.id;try{localStorage.removeItem(pkey(id))}catch(x){}D.profiles=D.profiles.filter(p=>p.id!==id);if(D.last===id)D.last=null;saveDevice();S=null;delArm=false;$('#app').innerHTML='';
    if(D.profiles.length)return showPicker();return newPerson()}
  case 'cpcopy':{const p=G&&G.cp&&G.cp.prompt;if(!p)return;navigator.clipboard.writeText(p).then(()=>toast('Copied. Paste it into Claude.'),()=>toast('Couldn’t copy. Use Open Claude instead.'));return}
  case 'cpgo':{const v=($('#cpin').value||'').trim();if(!v){$('#cpin').focus();return}return G.cp.onText(v)}
  case 'hlplain':{const h=($('#hl').value||'').trim(),n=($('#hlb').value||'').trim();if(!h||!n)return;S.deck['hn'+hash(h)]={f:h,ffa:'',b:n,bfa:false,x:'',t:'week',box:1,due:addDays(today(),1)};S.heads.unshift({d:today(),title:h.slice(0,80),summary:n,talk:''});S.heads=S.heads.slice(0,30);S.stats.heads++;addXP('people',8);emit('head');save();toast('Card saved · due tomorrow');return closeSheet()}
  case 'addcard':{const f=($('#nf').value||'').trim(),b=($('#nb').value||'').trim();if(!f||!b)return;const isfa=/[؀-ۿ]/.test(f);S.deck['u'+Date.now()]={f:isfa?'':f,ffa:isfa?f:'',b,bfa:/[؀-ۿ]/.test(b),x:'',t:'mine',box:1,due:addDays(today(),1)};save();toast('Card added · due tomorrow');return render()}
  }});
document.addEventListener('change',e=>{if(!S)return;if(e.target.id==='restwk'){S.rest=e.target.checked;save();render()}if(e.target.id==='mename'){const v=e.target.value.trim();if(v){S.name=v;save();renderTop()}}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='dg')checkDigits();else if(e.target.id==='est')checkEst()});
TOP.mine={n:'Mine',sk:'know'};
function route(){const h=(location.hash||'').slice(1);view=['ride','arcade','deck','progress','me'].includes(h)?h:'ride';delArm=false;render();$('#scroller').scrollTop=0}
window.addEventListener('hashchange',route);
function start(){registerSW();
  if(!D.profiles.length)return newPerson();
  if(D.profiles.length===1&&!D.profiles[0].pin)return openProfile(D.profiles[0].id);
  showPicker()}
start();
