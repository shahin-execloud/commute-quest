/* Commute Quest games: word match, memory pairs, proverb builder, digit span, grid sequence, anagrams, estimates,
   breathing, talking points and deck review. Carried over from version 1.0.0 with the new look. */
'use strict';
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
  <div class="pairs">${p.cards.map((c,k)=>{const up=p.up.includes(k)||p.won.includes(c.i);return `<button class="card${up?' up':''}${c.s==='fa'?' fa':''}${p.won.includes(c.i)?' won':''}" data-act="flip" data-k="${k}" aria-label="card ${k+1}">${up?esc(c.s==='fa'?W[c.i][0]:W[c.i][1]):'<span class="back"></span>'}</button>`}).join('')}</div>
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
  head();$('#after').innerHTML=`<div class="explain"><div class="vline ${ok?'ok':'bad'}">${ok?pickPraise():'Close. Here it is:'}</div><div class="fa" style="font-size:1.2rem">${esc(p[0])}</div>
   <button class="btn primary" data-act="nextpv">${g.r<2?'Next':'See score'}</button></div>`}
function nextPv(){const g=G.pv;g.r++;if(g.r<3)return newProv();finish('Proverbs',`${g.ok}/3`,['Proverbs make your Persian sound native. Try one in conversation this week.'])}

/* ---- digit span ---- */
function runDigits(onDone){openSheet('Digit span',onDone);G.d={trial:0,ok:0};emit('mem');digitTrial()}
function digitTrial(){const g=G.d;const n=S.span;let s='';for(let i=0;i<n;i++)s+=Math.floor(Math.random()*10);g.s=s;
  body(`${pbar(g.trial,3)}<p class="muted small">Trial ${g.trial+1} of 3 · ${n} digits. Tip: chunk them in threes.</p><div class="digits">${s.replace(/(\d{3})(?=\d)/g,'$1 ')}</div>`);
  later(()=>{body(`${pbar(g.trial,3)}<label class="field" for="dg">Type the ${n} digits<input type="text" id="dg" inputmode="numeric" autocomplete="off" style="text-align:center;font-size:1.5rem;letter-spacing:.2em"></label><button class="main" data-act="chkdig">Check</button>`);const i=$('#dg');if(i)i.focus()},n*650+900)}
function checkDigits(){const g=G.d;const v=($('#dg').value||'').replace(/\D/g,'');const ok=v===g.s;
  if(ok){g.ok++;addXP('mem',8+S.span);if(S.span>S.best.span)S.best.span=S.span;S.span++}else S.span=Math.max(4,S.span-1);
  body(`<div class="digits" style="font-size:1.6rem">${g.s}</div><div class="vline ${ok?'ok':'bad'}" style="text-align:center">${ok?'Correct. Next adds a digit.':'Not quite. Next is one shorter.'}</div><button class="main" data-act="nextdig">${g.trial<2?'Next trial':'See score'}</button>`)}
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
  $('#after').innerHTML=`<div class="explain"><div class="vline ${ok?'ok':'bad'}">${ok?pickPraise():'It was:'} <b>${a[0]}</b></div><button class="btn primary" data-act="nextan">${g.r<g.n-1?'Next':'See score'}</button></div>`}
function nextAn(){const g=G.a;g.r++;if(g.r<g.n)return newAn();finish('Anagrams',`${g.ok}/${g.n}`,['Vocabulary is half of architecture conversations.'])}

/* ---- estimation ---- */
function runEstimate(onDone){openSheet('Estimate it',onDone);const idx=E.map((e,i)=>[(S.seen['e'+i]||0)+Math.random()*.9+(e[4]==='know'||on(e[4])?0:99),i]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);G.e={idx,r:0,pts:0};drawEst()}
function drawEst(){const g=G.e;const e=E[g.idx[g.r]];body(`${pbar(g.r,3)}<p class="muted small">Round ${g.r+1} of 3 · Fermi estimate. Within 25% = bullseye.</p><div class="qtext">${esc(e[0])}</div>
 <label class="field" for="est">Your estimate (${esc(e[2])})<input type="text" id="est" inputmode="decimal" autocomplete="off" placeholder="e.g. 1200 or 1.2k or 3m"></label><button class="main" data-act="chkest">Lock it in</button><div id="after"></div>`);const i=$('#est');if(i)i.focus()}
function num(v){v=String(v).trim().toLowerCase().replace(/,/g,'');const m=v.match(/^([\d.]+)\s*(k|m|bn|b)?/);if(!m)return NaN;let n=parseFloat(m[1]);if(m[2]==='k')n*=1e3;if(m[2]==='m')n*=1e6;if(m[2]==='b'||m[2]==='bn')n*=1e9;return n}
function checkEst(){const g=G.e;if(g.locked)return;const e=E[g.idx[g.r]];const v=num($('#est').value);if(!(v>0)){$('#est').focus();return}g.locked=true;
  const r=Math.max(v/e[1],e[1]/v);const pts=r<=1.25?20:r<=1.5?14:r<=2?10:r<=5?5:2;g.pts+=pts;addXP(e[4],pts);if(r<=1.25)emit('est');S.seen['e'+g.idx[g.r]]=(S.seen['e'+g.idx[g.r]]||0)+1;
  const lab=r<=1.25?'Bullseye':r<=1.5?'Very close':r<=2?'Within 2×':r<=5?'Right ballpark':'Way off: worth remembering';
  $('#after').innerHTML=`<div class="explain"><div class="vline ${r<=2?'ok':'bad'}">${lab} · +${pts} XP</div><p><b>${e[1].toLocaleString()} ${esc(e[2])}</b>. ${esc(e[3])}</p><button class="btn primary" data-act="nextest">${g.r<2?'Next':'See score'}</button></div>`}
function nextEst(){const g=G.e;g.r++;g.locked=false;if(g.r<3)return drawEst();finish('Estimation',`${g.pts} pts`,['Fermi thinking: break big unknowns into parts you can guess.'])}

/* ---- breathing ---- */
const BREATH={box:{n:'Box 4-4-4-4',ph:[['Breathe in',4,1],['Hold',4,1],['Breathe out',4,.6],['Hold',4,.6]]},calm:{n:'Calm 4-6',ph:[['Breathe in',4,1],['Breathe out',6,.6]]}};
function runBreathe(onDone,mins=2){openSheet('Arrive calm',onDone);G.b={mode:'calm',mins,on:false};drawBreathSetup()}
function drawBreathSetup(){const b=G.b;body(`<p class="muted">Eyes open is fine on a train. Long, slow out-breaths tell your body the workday is over.</p>
 <div class="row"><div class="seg" role="group" aria-label="Pattern">${Object.keys(BREATH).map(k=>`<button aria-pressed="${b.mode===k}" data-act="bmode" data-v="${k}">${BREATH[k].n}</button>`).join('')}</div>
 <div class="seg" role="group" aria-label="Minutes">${[1,2,3].map(m=>`<button aria-pressed="${b.mins===m}" data-act="bmin" data-v="${m}">${m} min</button>`).join('')}</div></div>
 <div class="breath" id="bc"><b>Ready</b></div><button class="main" data-act="bstart">Start</button>`)}
function startBreath(){const b=G.b;b.on=true;const P=BREATH[b.mode].ph;let left=b.mins*60,pi=0,pl=P[0][1];
  body(`<div class="breath" id="bc"><b id="bl">${P[0][0]}</b></div><p class="small muted" style="text-align:center" id="bt"></p><button class="btn ghost" data-act="bend">Finish early</button>`);
  const set=()=>{const c=$('#bc');if(!c)return;c.style.transitionDuration=P[pi][1]+'s';c.style.transform='scale('+P[pi][2]+')';$('#bl').textContent=P[pi][0]};
  later(set,50);
  const tick=()=>{if(!G||!G.b||!G.b.on)return;left--;pl--;if(pl<=0){pi=(pi+1)%P.length;pl=P[pi][1];set()}const t=$('#bt');if(t)t.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' left';
    if(left<=0)return endBreath(true);later(tick,1000)};later(tick,1000)}
function endBreath(full){const b=G.b;if(!b.on)return;b.on=false;S.stats.breath++;emit('calm');addXP('calm',full?10*b.mins:5);finish('Breathing',ico('breathing',110),[full?'Nicely done. Notice how your shoulders feel.':'Every breath counts.'])}

/* ---- talking point ---- */
function runTalk(onDone){openSheet('Talking point',onDone);G.t={i:nextTalk(),n:0};drawTalk()}
function nextTalk(){const not=F.map((_,i)=>i).filter(i=>!S.talk.includes(i)&&!(G&&G.t&&G.t.i===i));const pool=not.length?not:F.map((_,i)=>i);return pool[hash(today()+(G&&G.t?G.t.n:0))%pool.length]}
function drawTalk(){const g=G.t;const f=F[g.i];const saved=S.talk.includes(g.i);
  body(`<div class="fact"><p class="label">Tell someone today</p><h2>${esc(f[0])}</h2><p>${esc(f[1])}</p><p class="hook">${esc(f[2])}</p></div>
  <div class="row"><button class="btn primary" data-act="savetalk" ${saved?'disabled':''}>${saved?'Saved':'Save to my talking points'}</button>${askMore(f[0]+': '+f[1])}</div>
  <p class="small muted">Saving puts it in your deck so you can retell it from memory. Retelling is the best retention trick there is.</p>
  <div class="row"><button class="btn ghost" data-act="talknext">Another one</button><button class="btn primary" data-act="talkdone">Done</button></div>`)}

/* ---- deck review ---- */
function runReview(onDone,max=12){const due=dueList().slice(0,max);if(!due.length){if(onDone){return runQuiz('Quick warm-up',pickItems(['know','people','tech','sport','music'],3),{onDone})}toast('Nothing due right now');return}
  openSheet('Deck review',onDone);G.r={q:due,i:0,ok:0,show:false};drawCard()}
function drawCard(){const g=G.r;const c=S.deck[g.q[g.i]];if(!c)return gradeCard(true,true);const T=TOP[c.t]||TOP.know;
  body(`${pbar(g.i,g.q.length)}<div class="spread small"><span class="pill">${ico(TICON[c.t]||'deck',22)}${esc(T.n)}</span><span class="muted">${g.i+1} / ${g.q.length} · box ${c.box}</span></div>
   ${c.ffa?`<div class="bigfa">${esc(c.ffa)}</div>`:''}${c.f?`<div class="qtext">${esc(c.f)}</div>`:''}
   <p class="small muted">Say the answer in your head first, then reveal.</p>
   ${g.show?`<div class="explain"><div class="${c.bfa?'fa':''}" style="font-size:1.15rem;font-weight:700">${esc(c.b)}</div>${c.x?`<p class="small">${esc(c.x)}</p>`:''}</div>
   <div class="row" style="justify-content:center"><button class="btn" data-act="again">Again</button><button class="btn primary" data-act="got">Got it</button></div>`:`<button class="main" data-act="reveal">Show answer</button>`}`)}
function gradeCard(ok,skip){const g=G.r;const id=g.q[g.i];const c=S.deck[id];
  if(c&&!skip){if(ok){c.box=Math.min(INT.length-1,c.box+1);c.due=addDays(today(),INT[c.box]);g.ok++;G.combo++;addXP('mem',6)}else{c.box=1;c.due=addDays(today(),1);G.combo=0;addXP('mem',2)}}
  g.i++;g.show=false;head();if(g.i<g.q.length)return drawCard();if(!dueList().length)emit('clear');
  finish('Deck review',`${g.ok}/${g.q.length}`,[dueList().length?`${dueList().length} still due`:'Deck clear for today'])}
