/* Commute Quest screens: the shell, Now / Today / Week, Arcade, Deck, Library, Progress, Me and Voice, people and
   PINs, backup, sharing, the What's new tour, updates and every tap. */
'use strict';
/* ================= shell ================= */
const TABS=[['ride','Ride'],['arcade','Arcade'],['deck','Deck'],['library','Library'],['progress','Progress']];   /* FR-2.17: five items, icon and label */
function buildShell(){document.body.className='cq2';document.body.innerHTML=`<header class="topbar" id="top"></header>
<div id="scroller"><main class="wrap" id="app"></main></div>
<div id="cta"></div>
<nav class="tabs" aria-label="Sections">${TABS.map(t=>`<a href="#${t[0]}" data-tab="${t[0]}">${ico(t[0],34)}${t[1]}</a>`).join('')}</nav>
<div class="layer" id="layer" role="dialog" aria-modal="true" hidden></div>
<div class="layer" id="pinlayer" role="dialog" aria-modal="true" hidden style="z-index:75"></div>
<div id="sheet" role="dialog" aria-modal="true" aria-labelledby="shTitle">
  <div class="sh-head"><button class="round" data-act="close" aria-label="Close">${GL.close}</button><h2 id="shTitle"></h2><div class="sh-right" id="shRight"></div></div>
  <div class="sh-body" id="shBody"><div class="sh-inner" id="gb"></div></div>
  <div class="sh-foot" id="shFoot"></div>
</div>
<div id="cele" hidden></div>
<div id="toasts" aria-live="polite"></div>`}
let view='ride',HV='now',HD=null,weekScroll=0;
function renderTop(){const el=$('#top');if(!el)return;if(!S){el.innerHTML='';return}
  el.innerHTML=`<a class="brand" href="#ride" style="text-decoration:none;color:inherit"><i aria-hidden="true"></i>Commute Quest</a>
   <div class="row" style="flex-wrap:nowrap;gap:8px">${online()?'':'<span class="pill" id="offpill"><span class="dot" aria-hidden="true"></span>Offline · OK</span>'}<a class="round${view==='me'||view==='voice'?' on':''}" href="#me" aria-label="Me: profile, settings and sharing">Me</a></div>`}
function render(){if(!S)return;const f={ride:viewHome,arcade:viewArcade,deck:viewDeck,library:viewLibrary,progress:viewProgress,me:viewMe,voice:viewVoice}[view]||viewHome;const out=f();
  $('#app').innerHTML=out[0];$('#cta').innerHTML=out[1]||'';renderTop();document.querySelectorAll('nav.tabs a').forEach(a=>a.setAttribute('aria-current',a.dataset.tab===view?'page':'false'))}
const head2=(k,h,right='')=>`<div class="head${right?' split':''}"><div><p class="kicker">${k}</p><h1>${h}</h1></div>${right}</div>`;
const mainBtn=(act,label,attrs='',arrow=true)=>`<button class="main" data-act="${act}" ${attrs}>${label}${arrow?GL.arrow:''}</button>`;

/* ================= home: Now, Today and Week (US-2.1 to US-2.4). All three are drawn from data on the phone. ================= */
const HVS=['now','today','week'];
const rideName=k=>k==='am'?'To work':'Home';
function switcher(){return `<div class="switch" role="group" aria-label="Views">${HVS.map(v=>`<button data-act="hv" data-v="${v}" aria-pressed="${HV===v&&!HD}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div>`}
function questChip(d,label){return questFor(d)?`<span class="pill">${GL.check}${label}: ready</span>`:`<span class="pill dash">${label}: not yet</span>`}
function questRow(){const t=today(),miss=!questFor(t)||!questFor(addDays(t,1));
  return `<div class="chipsrow"><span class="kicker" style="font-size:.75rem">Daily quest</span>${questChip(t,'Today')}${questChip(addDays(t,1),'Tomorrow')}</div>
   ${miss?(online()?(relayReady()?'<p class="note">Missing quests download by themselves while you have signal.</p>':'<button class="btn dash wide" data-act="getquest">Get the daily quests · needs signal</button>')
     :'<p class="note">Looking for new packs needs signal. Until then, rides use the questions on this phone.</p>'):''}`}
function startCta(){const up=nextUp();if(up.preview)return mainBtn('tab','Both rides done · Open the Arcade','data-v="arcade"');
  const started=plan(up.k).some(id=>day().rides[up.k][id]);return mainBtn('start',(started?'Continue ':'Start ')+rideName(up.k),`data-k="${up.k}"`)}
function viewHome(){if(HD)return viewDay(HD,true);return HV==='today'?viewDay(today()):HV==='week'?viewWeek():viewNow()}
function viewNow(){const up=nextUp(),info=stageInfo(up.id,up.k,up.d),p=plan(up.k),ms=stageMins(up.k),D0=day();const dn=id=>!up.preview&&!!D0.rides[up.k][id];
  const i=p.indexOf(up.id),left=p.reduce((a,id,j)=>a+(dn(id)?0:ms[j]),0),afterId=p.slice(i+1).find(id=>!dn(id)),after=afterId?stageInfo(afterId,up.k,up.d):null;
  const started=p.some(dn);
  return[`${switcher()}${head2(`${dlabel(up.d)} · ${rideName(up.k)} ride`,up.preview?'Tomorrow':'Next up')}
   <section class="hero" aria-label="Next exercise"><div class="glow">${ico(info.ic,120)}</div><h2>${esc(info.n)}</h2>
    <div class="pills"><span class="pill">${esc(info.tp)}</span><span class="pill">${esc(info.ty)}</span><span class="pill">${info.min} min</span><span class="pill line">+${info.xp} XP</span></div>
    <div class="segbar" role="img" aria-label="Stage ${i+1} of ${p.length}">${p.map(id=>`<span class="${dn(id)?'done':id===up.id?'next':''}"></span>`).join('')}</div>
    <p class="note">Stage ${i+1} of ${p.length} · ${left} min left in this ride</p></section>
   ${freshStrip()}
   <div class="strip">${after?ico(after.ic,40):ico('ride',40)}<div class="grow"><p class="kicker" style="font-size:.75rem">${after?'Then':'After this'}</p><b>${after?esc(after.n)+' · '+after.min+' min':'This ride is complete'}</b></div><button class="link" data-act="hv" data-v="today">Full day</button></div>
   ${goalRing()}${questRow()}`,
   up.preview?mainBtn('tab','Both rides done · Open the Arcade','data-v="arcade"'):mainBtn('start',started?'Continue':'Start',`data-k="${up.k}"`)]}
/* The full programme of one day. Today can be played; past days show what was done; future days show the plan (FR-2.08, FR-2.12). */
function viewDay(d,fromWeek){const t=today(),isT=d===t,past=d<t,D0=S.days[d],k0=kind();let nextK=null;if(isT){nextK=nextStage(k0)?k0:nextStage(k0==='am'?'pm':'am')?(k0==='am'?'pm':'am'):null}
  const rides=(isRest(d)&&!isT&&!past)?['am']:['am','pm'];
  const card=k=>{const p=plan(k),ms=stageMins(k);const dn=id=>!!(D0&&D0.rides&&D0.rides[k]&&D0.rides[k][id]);const done=p.filter(dn).length,nx=isT&&k===nextK?p.find(id=>!dn(id)):null;
    const rdone=!!(D0&&D0.done&&D0.done[k]);
    const sub=isT?(done?`${S.len} min · ${done} of ${p.length} done`:`${S.len} min · ${k==='am'?'this morning':'this evening'}`):past?(rdone?'Ride done':done?`${done} of ${p.length} done`:'Not played'):`${S.len} min · planned`;
    return `<section class="card" aria-label="${rideName(k)} ride"><div class="chead"><h2>${rideName(k)}</h2><span>${sub}</span></div><ol class="stages">${p.map((id,j)=>{const inf=stageInfo(id,k,d),isDone=dn(id);
      const st=isDone?`${GL.check}Done`:id===nx?'<span class="pill solid">Next</span>':past?'Missed':isT?'To come':'Planned';
      const inner=`${ico(inf.ic,30)}<span class="n">${esc(inf.n)}</span><span class="m">${ms[j]} min</span><span class="s">${st}</span>`;
      return `<li>${isT&&!isDone?`<button class="stage${id===nx?' next':''}" data-act="stage" data-id="${id}" data-k="${k}" aria-label="${esc(inf.n)}, ${ms[j]} minutes, ${id===nx?'next':'to come'}">${inner}</button>`:`<div class="stage${isDone?' done':''}">${inner}</div>`}</li>`}).join('')}</ol>
      ${isT&&!rdone&&k!==nextK&&p.some(id=>!dn(id))?`<div class="row" style="justify-content:flex-end;padding:0 8px"><button class="link" data-act="start" data-k="${k}">${done?'Continue':'Start'} ${rideName(k)}</button></div>`:''}</section>`};
  const qs=isT?todayQuests():[],DD=isT?day():null;const qd=qs.filter(q=>DD.q[q.id]).length;
  const ai=past?'':d===t||d===addDays(t,1)?(questFor(d)?`<span class="pill">${GL.check}Daily quest on this phone</span>`:`<span class="pill dash">Daily quest not yet</span>`):`<span class="pill dash">Daily quest arrives ${DOW[dow(addDays(d,-1))]}</span>`;
  const mins=rides.length*S.len;
  return[`${fromWeek?`<button class="link" data-act="hvback" style="align-self:flex-start;padding:0">${GL.back}&nbsp;Week</button>`:switcher()}
   ${head2(`${dlabel(d)} · ${rides.length} ride${rides.length>1?'s':''} · ${mins} min`,isT?'Today':relDay(d))}
   ${rides.map(card).join('')}
   <div class="chipsrow">${ai}${isT?`<span class="pill">Daily quests ${qd} of 3</span>`:''}${past&&D0?`<span class="pill">${D0.xp||0} XP earned</span>`:''}${!isT&&!past&&isRest(d)?'<span class="pill dash">Optional day</span>':''}</div>
   ${isT?`<section class="panel" aria-label="Today’s quests"><div class="spread"><h2>Today’s quests</h2><span class="small muted">+25 XP each</span></div>${qs.map(q=>{const dn=!!DD.q[q.id],pr=q.p?q.p(DD.c):null;return `<div class="quest${dn?' done':''}"><span class="ck">${dn?GL.checkBig.replace(/width="22" height="22"/,'width="12" height="12"'):''}</span><span class="qn grow">${esc(q.n)}</span>${pr&&!dn?`<span class="small muted">${Math.min(pr[0],pr[1])} of ${pr[1]}</span>`:dn?'<span class="sr">done</span>':''}</div>`}).join('')}</section>`:''}
   ${isT&&!questFor(t)&&online()&&!relayReady()?'<button class="btn dash wide" data-act="getquest">Get the daily quests · needs signal</button>':''}`,
   isT?startCta():fromWeek?`<button class="main" data-act="hvback">Back to the week</button>`:'']}
function viewWeek(){const t=today(),mon=addDays(t,-((dow(t)+6)%7)),days=Array.from({length:7},(_,i)=>addDays(mon,i));const a=new Date(parse(days[0])),b=new Date(parse(days[6]));
  const range=a.getUTCMonth()===b.getUTCMonth()?`${a.getUTCDate()} to ${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]}`:`${a.getUTCDate()} ${MON[a.getUTCMonth()]} to ${b.getUTCDate()} ${MON[b.getUTCMonth()]}`;
  const s=streak(),tm=addDays(t,1);
  const row=d=>{const x=new Date(parse(d)),D0=S.days[d],isT=d===t,past=d<t,rest=isRest(d);const title=dayTopics(d).map(x=>TOP[x].n).join(' · ');let sub,st;
    const rd=D0?(D0.done.am?1:0)+(D0.done.pm?1:0):0;
    if(isT){sub=`${S.len*2} min · ${rd} of 2 rides done`;st='<span class="pill solid" style="min-height:24px">Today</span>'}
    else if(past){sub=D0&&(rd||D0.xp)?`${rd} ride${rd===1?'':'s'} done · ${D0.xp||0} XP`:'No rides';
      st=counts(d)?`${GL.check}Done`:S.frozen[d]?'Freeze used':d<S.start?'Before you joined':rest?'<span class="pill dash">Optional</span>':'Missed'}
    else{sub=`${(rest?1:2)*S.len} min · ${d===tm?(questFor(d)?'Daily quest ready':'Daily quest not yet'):'quest arrives '+DOW[dow(addDays(d,-1))]}`;st=rest?'<span class="pill dash">Optional</span>':'Planned'}
    return `<li><button class="dayrow${isT?' today':''}" data-act="openday" data-d="${d}"${isT?' aria-current="date"':''}><span class="d"><span>${DOW[x.getUTCDay()]}</span><b>${x.getUTCDate()}</b></span><span class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></span><span class="s">${st}</span></button></li>`};
  return[`${switcher()}${head2(range,'This week',`<span class="pill line lg" style="margin-bottom:4px">${s}-day streak</span>`)}
   <ol class="days">${days.map(row).join('')}</ol>
   <p class="note">Tap a day for its full programme.${S.rest?' Weekends are optional and never break your streak.':''}${S.freezes?` You hold ${S.freezes} streak freeze${S.freezes>1?'s':''}.`:''}</p>`,startCta()]}

/* ================= arcade ================= */
const TILE={match:['persian','Word match','Race to pair 5 words'],pairs:['memory','Memory pairs','Flip and match'],faquiz:['quiz','Vocabulary','6 advanced words'],proverb:['talk','Proverb builder','Order the words'],poem:['poetry','Couplet duel','Finish the line'],
  digits:['memory','Digit span',''],corsi:['memory','Grid sequence',''],anagram:['tech','Tech anagram','Unscramble terms'],estimate:['estimate','Estimate it','Fermi puzzles'],talk:['talk','Talking point','A story for today'],breathe:['breathing','Breathe','1 to 3 minutes'],review:['deck','Deck review','']};
function tile(a,d){const t=TILE[a];return `<button class="tile" data-act="play" data-g="${a}">${ico(t[0],48)}<b>${esc(t[1])}</b><span>${esc(d||t[2])}</span></button>`}
function viewArcade(){const qt=['people','sport','music','tech','arch','know','poet','week'].filter(on);const pk=packs();
  const tq=t=>`<button class="tchip" data-act="quiz" data-t="${t}">${ico(TICON[t]||'quiz',30)}${esc(TOP[t].n)}</button>`;
  return[`${head2('Play anything, any time','Arcade')}
  <section class="panel"><h2>Quick quiz</h2><p class="small muted">Five questions. Misses go to your deck.</p><div class="chips">${qt.map(tq).join('')}</div></section>
  ${on('fa')||on('poet')?`<h2>Persian</h2><div class="tiles">${on('fa')?tile('match')+tile('pairs')+tile('faquiz')+tile('proverb'):''}${on('poet')?tile('poem'):''}</div>`:''}
  <h2>Memory and puzzles</h2><div class="tiles">${tile('digits','Adaptive, now '+S.span)}${tile('corsi','Spatial memory, now '+S.corsiL)}${on('tech')||on('arch')?tile('anagram'):''}${tile('estimate')}</div>
  <h2>Talk and calm</h2><div class="tiles">${tile('talk')}${tile('breathe')}${tile('review',dueList().length+' due')}</div>
  <section class="panel"><div class="spread"><h2>New from Claude</h2><span class="pill dash">Needs signal</span></div>
   <p class="small muted">An extra pack is six new questions on one topic. It is stored on your phone, so you can play it later with no signal. ${relayReady()?'':'It uses your Claude app: the request is filled in and you paste the answer back.'}</p>
   <div class="chips">${ALLTOPICS.filter(on).map(t=>`<button class="tchip" data-act="pack" data-t="${t}" ${online()?'':'disabled'}>${ico(TICON[t],30)}${esc(TOP[t].n)}</button>`).join('')}</div>
   ${online()?'':'<p class="note">You are offline. Extra packs and headlines need signal; everything else works.</p>'}
   <button class="btn" data-act="headline">Headline → card</button></section>
  ${pk.length?`<section class="panel"><h2>Packs on your phone</h2><div class="list">${pk.map(p=>`<button class="qrow" data-act="playpack" data-k="${esc(p.q.k)}">${ico(TICON[p.q.topic]||'quiz',40)}<span class="t"><b>${esc((TOP[p.q.topic]||TOP.know).n)} pack</b><span>${p.left} of ${p.n} still to play · ${relDay(p.q.date)}</span></span><span class="s lime">Play</span></button>`).join('')}</div></section>`:''}`,
  mainBtn('quiz','Play a mixed quiz','data-t="mix"')]}

/* ================= deck ================= */
let deckFilter='all';
function viewDeck(){const ids=Object.keys(S.deck),due=dueList(),ts=[...new Set(ids.map(k=>S.deck[k].t))];
  const list=ids.filter(k=>deckFilter==='all'||S.deck[k].t===deckFilter).sort((a,b)=>S.deck[a].due<S.deck[b].due?-1:1).slice(0,80);
  return[`${head2('Spaced repetition','Your deck')}
  <p class="small muted">Misses, new Persian words, saved talking points and headlines come back after 1, 2, 4, 8, 16 and 35 days, so they stick.</p>
  <div class="stats"><div class="stat"><b>${due.length}</b><span>due today</span></div><div class="stat"><b>${ids.length}</b><span>cards · ${ids.filter(k=>S.deck[k].box>=5).length} mastered</span></div></div>
  ${S.talk.length||S.heads.length?`<section class="panel"><h2>Your talking points</h2><div class="list">${S.talk.map(i=>`<div class="item"><span class="f">${esc(F[i][0])}</span><span class="small muted">${esc(F[i][2])}</span></div>`).join('')}${S.heads.slice(0,8).map(h=>`<div class="item"><span class="f">${esc(h.title)}</span><span class="small muted">${esc(h.talk||h.summary)}</span></div>`).join('')}</div></section>`:''}
  <section class="panel"><h2>Add your own card</h2><label class="field" for="nf">Front: a question, or a Persian word<input type="text" id="nf" autocomplete="off"></label><label class="field" for="nb">Back<input type="text" id="nb" autocomplete="off"></label><button class="btn" data-act="addcard">Add card</button></section>
  <div class="filters" role="group" aria-label="Show cards from"><button class="fchip" data-act="df" data-t="all" aria-pressed="${deckFilter==='all'}">All</button>${ts.map(t=>`<button class="fchip" data-act="df" data-t="${t}" aria-pressed="${deckFilter===t}">${esc((TOP[t]||{n:'Mine'}).n)}</button>`).join('')}</div>
  <div class="list">${list.map(k=>{const c=S.deck[k];return `<div class="item"><span class="f${c.ffa?' fa':''}"${c.ffa?' lang="fa"':''}>${esc(c.ffa||c.f)}</span><span class="small${c.bfa?' fa':''}">${esc(c.b)}</span><span class="small muted">Box ${c.box} · due ${c.due<=today()?'today':esc(dlabel(c.due))}</span></div>`}).join('')||'<p class="muted">Your deck fills up as you play.</p>'}</div>`,
  due.length?mainBtn('review',`Review ${due.length} due card${due.length>1?'s':''}`):`<button class="main" disabled>Nothing due today</button>`]}

/* ================= library (US-1.7): every question met, searchable, on the phone ================= */
const LF={q:'',f:'all',t:'',d:''};
function libList(){const t=today(),nq=normQ(LF.q);const cut=LF.d==='7'?addDays(t,-6):LF.d==='30'?addDays(t,-29):LF.d==='today'?t:'';
  return [...LIB.values()].filter(r=>!r.flagged&&r.q!=null&&r.a).filter(r=>{
    if(LF.f==='wrong'&&r.lastOk!==false)return false;if(LF.f==='right'&&r.lastOk!==true)return false;if(LF.f==='saved'&&!S.deck[r.id])return false;
    if(LF.t&&(r.t==='week'?'people':r.t)!==LF.t)return false;
    if(LF.d==='old'){if(!r.old||r.at.length>1)return false}else if(cut&&!((r.last||'')>=cut))return false;
    if(nq&&!normQ((r.qfa||'')+' '+r.q+' '+r.a).includes(nq))return false;return true})
   .sort((a,b)=>(b.last||'')<(a.last||'')?-1:(b.last||'')>(a.last||'')?1:0)}
function libRows(list){if(!list.length)return `<li><p class="muted">${LIB.size?'No question matches. Clear the search or the filters.':'Questions appear here as you answer them, built-in and AI alike.'}</p></li>`;
  return list.slice(0,80).map(r=>{const st=r.lastOk===true?`${GL.check}Right`:r.lastOk===false?`${GL.cross}Wrong`:'<span class="muted">Met</span>';
    return `<li><button class="qrow" data-act="libopen" data-id="${esc(r.id)}">${ico(TICON[r.t]||'quiz',40)}<span class="t">${r.qfa?`<b class="two"><span class="fa" lang="fa" dir="rtl">${esc(r.qfa)}</span><span>${mixed(r.q)}</span></b>`:`<b>${mixed(r.q)}</b>`}<span>${esc((TOP[r.t]||TOP.know).n)} · ${r.last?relDay(r.last):'Before the update'}${r.src==='ai'?' · AI quest':''}</span></span><span class="s">${st}</span></button></li>`}).join('')+(list.length>80?`<li><p class="note center">Showing the latest 80 of ${list.length}. Search to narrow it down.</p></li>`:'')}
function viewLibrary(){const list=libList(),wrong=[...LIB.values()].filter(r=>r.lastOk===false&&!r.flagged&&itemPlayable(r.id));
  const chip=(v,l)=>`<button class="fchip" data-act="lf" data-v="${v}" aria-pressed="${LF.f===v}">${l}</button>`;
  return[`${head2('Every question you have met, on this phone','Library')}
  <label class="search">${GL.search}<span class="sr">Search questions</span><input type="search" id="libq" placeholder="Search questions" value="${esc(LF.q)}" autocomplete="off"></label>
  <div class="filters" role="group" aria-label="Filters">${chip('all','All')}${chip('wrong','Wrong')}${chip('right','Right')}${chip('saved','Saved')}
   <label class="fsel"><span class="sr">Topic</span><select id="libt"><option value="">Topic</option>${ALLTOPICS.map(t=>`<option value="${t}"${LF.t===t?' selected':''}>${esc(TOP[t].n)}</option>`).join('')}</select></label>
   <label class="fsel"><span class="sr">Date</span><select id="libd">${[['','Date'],['today','Today'],['7','Last 7 days'],['30','Last 30 days'],['old','Before the update']].map(o=>`<option value="${o[0]}"${LF.d===o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></label></div>
  <p class="note" id="libcount">${list.length} question${list.length===1?'':'s'}</p>
  <ul class="plain" id="liblist" style="gap:8px">${libRows(list)}</ul>`,
  wrong.length?mainBtn('libwrong',`Practise ${Math.min(wrong.length,8)} I got wrong`):LIB.size?mainBtn('quiz','Play a mixed quiz','data-t="mix"'):mainBtn('tab','Start a ride','data-v="ride"')]}
function itemPlayable(id){const it=itemById(id);return !!it&&Array.isArray(it.o)&&it.o.length>=3&&!S.flag[id]}
/* FR-1.20: the question, the last answer, the correct answer, the tip, both explanations and past attempts, with Try again and Add to deck. */
function libOpen(id){const r=LIB.get(id);if(!r)return;const it=itemById(id)||{id,t:r.t,q:r.q,qfa:r.qfa,a:r.a,o:r.o||[],optfa:r.optfa,x:r.x||'',tip:r.tip||'',more:r.more||''};
  const T=TOP[it.t]||TOP.know,short=it.x||('The answer is '+it.a+'.'),long=it.more||'',can=itemPlayable(id),inDeck=!!S.deck[id];
  openSheet('Library');G.plain=true;G.say={};G.lib=id;G.sayLabel='Read the question and answer aloud';G.sayHead=()=>{const rd=S.voice.read,t=[];if(rd.q){if(it.qfa)t.push(it.qfa);t.push(it.q)}if(rd.a)t.push(it.a);return t};
  const fa=v=>it.optfa?`<span class="fa" lang="fa" dir="rtl">${esc(v)}</span>`:mixed(v);
  body(`<div class="qmeta"><span class="tp">${ico(TICON[it.t]||'quiz',34)}${esc(T.n)}</span><span class="pill">${r.feed?'New pack':r.src==='ai'?'AI quest':r.src==='old'?'Fresh pack':'Built-in'}</span>${it.lvl?lvChip(it):''}</div>
   ${it.qfa?`<div class="bigfa" lang="fa">${esc(it.qfa)}</div>`:''}<h1 class="qtext sm">${mixed(it.q)}</h1>
   <div class="qa"><p class="q">Your last answer</p><p class="a" style="font-size:1.0625rem">${r.lastAns?fa(r.lastAns)+' · '+(r.lastOk?'<span class="lime">Right</span>':'<span class="warn">Wrong</span>'):r.lastOk===true?'<span class="lime">Right</span>':r.lastOk===false?'<span class="warn">Wrong</span>':'Not recorded before version 2.0'}</p>
    <p class="q" style="margin-top:8px">Correct answer</p><p class="a">${fa(it.a)}</p></div>
   ${can?`<div class="tipbox"><p class="label">Tip</p><p>${mixedBlock(tipFor(it))}</p></div>`:''}
   <section class="xcard"><div class="xh"><h2 class="label">In short</h2>${spk('short',[short],'Read the short explanation aloud')}</div><p>${mixedBlock(short)}</p></section>
   ${long?`<section class="xcard"><div class="xh"><h2 class="label">More</h2>${spk('long',[long],'Read the longer explanation aloud')}</div><p class="long">${mixedBlock(long)}</p>${readLinks(it)}</section>`:''}
   ${digBtn(id)?`${digBtn(id)}<span id="digslot"></span>`:''}
   <section class="panel"><h2>Past attempts</h2>${r.old?`<p class="small muted">Answered ${r.n} time${r.n===1?'':'s'} in all. Dates and results of each attempt are recorded from version 2.0.</p>`:''}
    ${r.at.length?`<ul class="plain">${r.at.slice(-12).reverse().map(a=>`<li class="spread small"><span>${dlabel(a[0])}</span><span>${a[1]?'<span class="lime">Right</span>':'<span class="warn">Wrong</span>'}${a[2]?' · tip used':''}</span></li>`).join('')}</ul>`:'<p class="small muted">No dated attempts yet.</p>'}</section>
   <div class="pair"><button class="btn" data-act="todeck" ${inDeck?'disabled':''}>${inDeck?'In your deck':'Add to deck'}</button>${askBtn(it)}</div>
   <button class="link" data-act="flag" style="align-self:center">Report a mistake in this question</button>`,
   can?mainBtn('libtry','Try again',`data-id="${esc(id)}"`):`<button class="main" data-act="close">Close</button>`);head()}

/* ================= progress ================= */
function ring(v,max,size=46){const r=(size-6)/2,c=2*Math.PI*r,p=Math.min(1,v/max);return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#263040" stroke-width="5"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${p>=1?'#C8FF3E':'#3EE6FF'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}" transform="rotate(-90 ${size/2} ${size/2})"/></svg>`}
function viewProgress(){const T=totalXP(),L=lvl(T,120),acc=S.stats.ans?Math.round(S.stats.ok/S.stats.ans*100):0,t=today(),D0=day();
  const heat=[];const mon=addDays(t,-((dow(t)+6)%7)),start=addDays(mon,-77);for(let i=0;i<84;i++){const d=addDays(start,i);if(d>t){heat.push('<i style="visibility:hidden"></i>');continue}const x=S.days[d]?S.days[d].xp:0;const cls=S.frozen[d]?'fz':x>=200?'l4':x>=120?'l3':x>=60?'l2':x>0?'l1':isRest(d)?'rest':'';heat.push(`<i class="${cls}" title="${d}: ${x} XP"></i>`)}
  const wk=[];for(let i=6;i>=0;i--){const d=addDays(t,-i);wk.push(S.days[d]?S.days[d].xp:0)}const mx=Math.max(S.goal,...wk);const nr=RANKS.find(r=>r[0]>L.n);
  return[`${head2(`Level ${L.n} · ${esc(rank(L.n))}`,`${T.toLocaleString()} XP`)}
   <div class="pbar" style="height:8px"><i style="width:${Math.round(L.pct*100)}%"></i></div><p class="note">${L.need} XP to level ${L.n+1}${nr?` · next rank: ${esc(nr[1])} at level ${nr[0]}`:''}</p>
   <div class="stats"><div class="stat"><b>${streak()}</b><span>day streak · best ${S.bestStreak}${S.freezes?` · ${S.freezes} freeze${S.freezes>1?'s':''}`:''}</span></div><div class="stat" style="display:flex;gap:10px;align-items:center">${ring(D0.xp,S.goal,44)}<div><b style="font-size:1.25rem">${D0.xp}</b><span>of ${S.goal} XP today</span></div></div>
    <div class="stat"><b>${acc}%</b><span>accuracy · ${S.stats.ans} answers</span></div><div class="stat"><b>${S.stats.rides}</b><span>rides · ${Object.keys(S.badges).length} of ${BADGES.length} badges</span></div></div>
   <section class="panel"><h2>Question level by topic</h2><p class="small muted">Right answers without a tip raise a topic’s level. Harder questions earn more XP.</p>${levelsRow()}</section>
   <section class="panel"><h2>Skills</h2>${Object.keys(SK).map(k=>{const v=S.xp[k]||0,l=lvl(v,60);return `<div class="skill"><div class="spread"><span class="row" style="gap:8px">${ico(TICON[k]||'quiz',26)}${esc(SK[k].n)}</span><span class="small muted">Level ${l.n} · ${v} XP</span></div><div class="pbar"><i style="width:${Math.round(l.pct*100)}%"></i></div></div>`}).join('')}</section>
   <section class="panel"><h2>Last 7 days</h2><div class="bars" role="img" aria-label="XP for each of the last seven days">${wk.map((v,i)=>`<div><i class="${v>=S.goal?'goal':''}" style="height:${Math.round(v/mx*70)+2}px"></i><span class="small muted">${DOW[dow(addDays(t,i-6))][0]}</span></div>`).join('')}</div>
    <div class="spread small"><span class="muted">Daily goal</span><div class="seg" role="group" aria-label="Daily goal">${[100,150,250].map(g=>`<button aria-pressed="${S.goal===g}" data-act="goal" data-v="${g}">${g}</button>`).join('')}</div></div></section>
   <section class="panel"><h2>12 weeks</h2><div class="heat">${heat.join('')}</div></section>
   <section class="panel"><h2>Badges</h2><div class="badges">${BADGES.map(b=>`<div class="badge${S.badges[b[0]]?' on':''}">${ico(b[1],44)}<b>${esc(b[2])}</b><span>${esc(b[3])}${S.badges[b[0]]?'':' · not yet'}</span></div>`).join('')}</div></section>
   <section class="panel"><h2>Personal bests</h2><div class="small" style="display:grid;gap:6px">
    <div class="spread"><span>Digit span</span><b>${S.best.span||'–'}</b></div><div class="spread"><span>Grid sequence</span><b>${S.best.corsi||'–'}</b></div>
    <div class="spread"><span>Word match time</span><b>${S.best.match?S.best.match+'s':'–'}</b></div><div class="spread"><span>Memory pairs</span><b>${S.best.pairs?S.best.pairs+' moves':'–'}</b></div>
    <div class="spread"><span>Longest answer streak</span><b>${S.best.combo||'–'}</b></div><div class="spread"><span>Persian words met</span><b>${W.filter((_,i)=>S.seen['w'+i]||S.seen['wr'+i]).length} of ${W.length}</b></div></div></section>`,
   mainBtn('tab','Go to today’s ride','data-v="ride"')]}

/* ================= people, setup, PIN, backup, install, share ================= */
const isStandalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let deferredPrompt=null;
function srcUrl(){const m=location.hostname.match(/^([^.]+)\.github\.io$/);if(!m)return 'https://github.com/';const repo=location.pathname.split('/').filter(Boolean)[0];return 'https://github.com/'+m[1]+'/'+(repo&&!/\.html$/.test(repo)?repo:m[1]+'.github.io')}
function appUrl(){return location.href.replace(/[?#].*$/,'').replace(/index\.html$/,'')}
function initials(n){n=String(n||'?').trim();return (n.split(/\s+/).map(w=>w[0]).join('').slice(0,2)||'?').toUpperCase()}
function avatar(name,color,cls=''){return `<span class="av ${cls}" style="background:${esc(color||COLORS[0])}" aria-hidden="true">${esc(initials(name))}</span>`}
function layer(h){const el=$('#layer');el.hidden=false;el.innerHTML=`<div class="layer-in">${h}</div>`;el.scrollTop=0}
function hideLayer(){const el=$('#layer');el.hidden=true;el.innerHTML=''}
const brandRow=`<div class="brand"><i aria-hidden="true"></i>Commute Quest</div>`;
function installBlock(){if(isStandalone())return '';
  if(deferredPrompt)return `<button class="btn primary wide" data-act="install">Install the app on this phone</button>`;
  if(isIOS())return `<div class="panel"><h2>Put it on your Home Screen</h2><ol class="steps"><li>Tap <b>Share</b> in Safari. On newer iPhones, tap <b>⋯</b> next to the address bar first.</li><li>Choose <b>Add to Home Screen</b>, keep <b>Open as Web App</b> on, and tap <b>Add</b>.</li><li>Open Commute Quest from its new icon and set up there. iPhone keeps Safari and the installed app apart.</li></ol></div>`;
  return `<p class="small muted">To install: open your browser menu (⋮) and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`}

/* setup for a new person */
let OB=null;
const TOPICHELP={fa:'Advanced words, idioms, proverbs',poet:'Hafez, Saadi, Rumi and more',music:'Persian and world music',people:'Notable people and the news',sport:'Records, legends, big events',tech:'AI, computing and its history',arch:'Software architecture for tech leads',know:'Fun facts, history, science'};
const topicBtn=(t,onNow,act)=>`<button class="topic${onNow?' on':''}" data-act="${act}" data-v="${t}" aria-pressed="${onNow}">${ico(TICON[t],40)}<span><b>${esc(SK[t].n)}</b><span>${esc(TOPICHELP[t])}</span></span></button>`;
function newPerson(){OB={step:D.welcomed?1:0,name:'',color:COLORS[D.profiles.length%COLORS.length],topics:ALLTOPICS.slice(),len:20,rest:true,goal:150};renderOB()}
function renderOB(){const o=OB;const back=o.step>(D.welcomed?1:0)?`<button class="round" data-act="obback" aria-label="Back">${GL.back}</button>`:(D.profiles.length?`<button class="round" data-act="obcancel" aria-label="Cancel">${GL.close}</button>`:'<span></span>');
  if(o.step===0)return layer(`${brandRow}<div class="tourart">${ico('ride',96)}${ico('quiz',96)}${ico('library',96)}</div><p class="kicker">Free · no sign-up · works offline</p><h1>Your commute, turned into a daily game</h1>
   <p>Quizzes, puzzles, memory challenges, Persian words and poems, fun facts to share, and two minutes of calm on the way home.</p>
   <ul class="small muted" style="margin:0;padding-inline-start:20px;display:grid;gap:4px"><li>A tip, a short explanation and a longer one for every question.</li><li>Works in tunnels: everything is stored on your phone.</li><li>Streaks, levels, quests and badges keep it fun.</li></ul>
   ${installBlock()}<span class="grow"></span><button class="main" data-act="obnext">Get started${GL.arrow}</button>
   <button class="btn ghost wide" data-act="restore">Restore from a backup</button>`);
  if(o.step===1)return layer(`<div class="spread">${back}<span class="small muted">1 of 3</span></div><h1>What should we call you?</h1>
   <label class="field" for="obname">Your name<input type="text" id="obname" value="${esc(o.name)}" autocomplete="given-name" maxlength="24"></label>
   <div><p class="small muted" style="margin-bottom:6px">Pick a colour</p><div class="row">${COLORS.map(c=>`<button class="swatch${o.color===c?' on':''}" style="background:${c}" data-act="obcolor" data-v="${c}" aria-label="Colour ${COLORS.indexOf(c)+1}" aria-pressed="${o.color===c}"></button>`).join('')}</div></div>
   <span class="grow"></span><button class="main" data-act="obnext">Next${GL.arrow}</button>`);
  if(o.step===2)return layer(`<div class="spread">${back}<span class="small muted">2 of 3</span></div><h1>What do you want to get better at?</h1><p class="muted small">Memory games, talking points and calm are always on. You can change these any time in Me.</p>
   <div class="topicgrid">${ALLTOPICS.map(t=>topicBtn(t,o.topics.includes(t),'obtopic')).join('')}</div>
   <p class="small warn" id="obmsg" role="status"></p><span class="grow"></span><button class="main" data-act="obnext">Next${GL.arrow}</button>`);
  return layer(`<div class="spread">${back}<span class="small muted">3 of 3</span></div><h1>Your commute</h1>
   <div><p class="small muted" style="margin-bottom:6px">How long is each ride, roughly?</p><div class="seg" role="group" aria-label="Ride length">${[10,20,30].map(m=>`<button aria-pressed="${o.len===m}" data-act="oblen" data-v="${m}">${m} min</button>`).join('')}</div></div>
   <div><p class="small muted" style="margin-bottom:6px">Daily XP goal</p><div class="seg" role="group" aria-label="Daily goal">${[[100,'Easy'],[150,'Steady'],[250,'Keen']].map(g=>`<button aria-pressed="${o.goal===g[0]}" data-act="obgoal" data-v="${g[0]}">${g[1]}</button>`).join('')}</div></div>
   <label class="setrow"><span class="grow"><b>Weekends are optional</b><span class="s">They never break your streak</span></span><input type="checkbox" id="obrest" ${o.rest?'checked':''}></label>
   <span class="grow"></span><button class="main" data-act="obdone">Start my first ride${GL.arrow}</button>`)}
function obCreate(){const o=OB;const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  S=norm({v:DATA,news:NEWS,name:o.name.trim()||'Me',color:o.color,topics:o.topics,len:o.len,rest:o.rest,goal:o.goal},id);
  D.profiles.push({id,name:S.name,color:S.color});D.last=id;D.welcomed=true;saveDevice();save();OB=null;hideLayer();HV='now';HD=null;
  Promise.all([loadStore(id),loadFeed()]).then(()=>{if(!S||S.id!==id)return;seedLevels();save();if(location.hash!=='#ride')location.hash='#ride';route();toast('Welcome aboard, '+firstName()+'!');ensureQuests().then(()=>hunt())})}

/* picker + PIN */
function showPicker(){S=null;Voice.stop();renderTop();$('#app').innerHTML='';$('#cta').innerHTML='';layer(`${brandRow}<h1>Who is riding?</h1>
  <div class="people">${D.profiles.map(p=>`<button class="person" data-act="pickp" data-id="${esc(p.id)}">${avatar(p.name,p.color,'lg')}<span>${esc(p.name||'?')}</span>${p.pin?'<span class="small muted">PIN</span>':''}</button>`).join('')}
  <button class="person add" data-act="newperson"><span class="av lg" style="background:var(--panel2);color:var(--text)">+</span><span>Add a person</span></button></div>
  <span class="grow"></span><button class="btn ghost wide" data-act="restore">Restore from a backup</button>`)}
let PIN={id:null,buf:'',mode:'enter',first:''};
const hashPin=(pin,id)=>{let h=5381;const s=pin+'|'+id;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)};
function pinPad(id,mode){PIN={id,buf:'',mode,first:''};renderPin()}
function renderPin(msg=''){const m=D.profiles.find(p=>p.id===PIN.id)||{};const title=PIN.mode==='enter'?'Enter your PIN':PIN.mode==='set1'?'Choose a 4-digit PIN':'Type it again';
  const el=$('#pinlayer');el.hidden=false;el.innerHTML=`<div class="layer-in" style="align-items:center;text-align:center">${avatar(m.name,m.color,'lg')}<h1>${title}</h1><div class="pindots" role="img" aria-label="${PIN.buf.length} of 4 digits entered">${[0,1,2,3].map(i=>`<i class="${i<PIN.buf.length?'on':''}"></i>`).join('')}</div><p class="small warn" style="min-height:1.5em" role="status">${esc(msg)}</p>
   <div class="pinpad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="pin" data-v="${n}">${n}</button>`).join('')}<button data-act="pincancel" aria-label="Cancel">${GL.close}</button><button data-act="pin" data-v="0">0</button><button data-act="pinback" aria-label="Delete the last digit">${GL.back}</button></div></div>`}
function pinPress(v){if(PIN.buf.length>=4)return;PIN.buf+=v;renderPin();if(PIN.buf.length<4)return;const m=D.profiles.find(p=>p.id===PIN.id);
  if(PIN.mode==='enter'){if(m&&m.pin===hashPin(PIN.buf,PIN.id)){$('#pinlayer').hidden=true;openProfile(PIN.id,true)}else{PIN.buf='';renderPin('That PIN is not right. Try again.')}}
  else if(PIN.mode==='set1'){PIN.first=PIN.buf;PIN.buf='';PIN.mode='set2';renderPin()}
  else if(PIN.buf===PIN.first){m.pin=hashPin(PIN.buf,PIN.id);saveDevice();$('#pinlayer').hidden=true;toast('PIN saved');render()}
  else{PIN.buf='';PIN.mode='set1';renderPin('The PINs did not match. Start again.')}}
/* Opening a person's profile. Data saved by an older version is read where it is, copied aside first (FR-1.30),
   given default values for new fields (FR-1.28) and then used to build the Library once (FR-1.29). */
let BAK=null;
async function openProfile(id,unlocked){const m=D.profiles.find(p=>p.id===id);if(!m)return showPicker();if(m.pin&&!unlocked)return pinPad(id,'enter');
  const raw=readLS(pkey(id));S=norm(raw,id);if(!S.name)S.name=m.name||'';if(!S.color)S.color=m.color;D.last=id;saveDevice();hideLayer();$('#pinlayer').hidden=true;HV='now';HD=null;BAK=null;
  await Promise.race([Promise.all([loadStore(id),loadFeed()]),new Promise(r=>setTimeout(r,2500))]);if(!S||S.id!==id)return;
  try{BAK=await Store.get('bak',id);if(BAK&&BAK.at<Date.now()-30*864e5){await Store.del('bak',id);BAK=null}}catch(e){}
  if(raw&&S.v<DATA){if(!BAK){BAK={k:id,pid:id,at:Date.now(),from:raw.ver||'1.0.0',state:JSON.parse(JSON.stringify(raw))};try{await Store.put('bak',BAK)}catch(e){}}upgrade(S)}
  if(!S||S.id!==id)return;
  if(S.lib<DATA&&storeReady)await buildLibrary();
  if(!S||S.id!==id)return;seedLevels();applyFreeze();save();route();
  purgeOld();ensureQuests().then(()=>hunt());checkStorage();
  if(S.tour<DATA){S.news=NEWS;save();showTour(0)}else if(S.news!==NEWS)showNews()}
/* NFR-08: when the phone's storage for the app is nearly full, warn and offer a backup. */
async function checkStorage(){const f=await Store.fullness();if(f!=null&&f>=.9)storeTrouble()}

/* backup: a code or a file that holds the profile, voice settings, answer history and answered AI questions (FR-1.31) */
const b64=s=>btoa(unescape(encodeURIComponent(s))),unb64=s=>decodeURIComponent(escape(atob(s)));
function backupCode(){const qs=[...AIQ.values()].filter(q=>answered(q.id));
  return 'CQ2.'+b64(JSON.stringify({k:'commute-quest',v:2,ver:VERSION,state:S,lib:[...LIB.values()],qs}))}
/* Reads a backup made by this version (CQ2) or by version 1.0.0 (CQ1). */
function parseBackup(code){code=String(code||'').trim();const m=code.match(/CQ([12])\.([A-Za-z0-9+/=]+)/);if(!m)throw new Error('bad');const o=JSON.parse(unb64(m[2]));if(!o||o.k!=='commute-quest'||!o.state||!o.state.id)throw new Error('bad');return o}
function backupSheet(){openSheet('Your backup');G.plain=true;head();const code=backupCode();
  body(`<p class="small">Keep this somewhere safe, for example email it to yourself. It holds your progress, deck, voice settings, answer history and the AI questions you have answered. To restore, open Commute Quest on any phone and choose <b>Restore from a backup</b>.</p>
  <label class="sr" for="bkcode">Backup code</label><textarea id="bkcode" readonly style="min-height:140px;font-size:.8rem;direction:ltr">${esc(code)}</textarea>
  <button class="btn wide" data-act="bkcopy">Copy the code</button>`,`<button class="main" data-act="bkshare">Save as a file</button>`)}
function restoreSheet(){openSheet('Restore from a backup');G.plain=true;head();
  body(`<p class="small">Paste your backup code, or choose a backup file. Codes made by version 1.0.0 work too.</p><label class="field" for="rscode">Backup code<textarea id="rscode" style="direction:ltr"></textarea></label>
  <label class="field" for="rsfile">Or a backup file<input type="file" id="rsfile" accept=".txt,text/plain"></label><p class="small warn" id="rsmsg" role="status"></p>`,`<button class="main" data-act="rsgo">Restore</button>`)}
async function restoreFrom(code){let o;try{o=parseBackup(code)}catch(e){const el=$('#rsmsg');if(el)el.textContent='That code does not look right. Check you copied all of it.';return}
  const id=o.state.id;if(!writeLS(pkey(id),o.state)){const el=$('#rsmsg');if(el)el.textContent='This phone’s storage is full, so the backup could not be restored.';return}
  const ops=[];for(const r of (Array.isArray(o.lib)?o.lib:[]))if(r&&r.id)ops.push(['lib','put',Object.assign({},r,{k:id+'|'+r.id,pid:id})]);
  for(const q of (Array.isArray(o.qs)?o.qs:[]))if(q&&q.id)ops.push(['q','put',Object.assign({},q,{k:id+'|'+q.id,pid:id})]);
  try{await Store.batch(ops)}catch(e){}
  let m=D.profiles.find(p=>p.id===id);if(!m){m={id};D.profiles.push(m)}m.name=o.state.name;m.color=o.state.color;D.welcomed=true;saveDevice();
  if(G){G.timers.forEach(clearTimeout)}G=null;$('#sheet').classList.remove('on');hideLayer();await openProfile(id,true);toast('Restored. Welcome back!')}

/* share card (FR-2.21): two taps from home, Me then Share the app */
function qrSvg(){try{if(typeof qrcode!=='function'||location.protocol==='file:')return '';const q=qrcode(0,'M');q.addData(appUrl());q.make();return `<div class="qr">${q.createSvgTag({cellSize:6,margin:2,scalable:true})}</div>`}catch(e){return ''}}
function shareCard(){layer(`<div class="spread"><span></span><button class="round" data-act="layerclose" aria-label="Close">${GL.close}</button></div>
  <div class="sharecard">${brandRow}<p class="muted">Turn your commute into a daily brain game.<br>Free, no sign-up, works in tunnels.</p>${qrSvg()||ico('ride',160)}<p class="small muted" style="word-break:break-all">${esc(appUrl())}</p><p class="label">Scan with your phone camera</p></div>
  <button class="main" data-act="shareapp">Share the link</button><a class="btn ghost wide" href="poster.html" target="_blank" rel="noopener">Printable poster</a>`)}

/* What's new tour (FR-2.27): three cards, once per person after the update, can be skipped */
const TOUR=[[['ride','progress','library'],'A new look, built for the Tube','One clear action on every screen, big enough for one thumb. New 3D icons, each with its name beside it. A small marker shows when you are offline and that everything still works.'],
 [['deck','quiz','breathing'],'Now, Today and Week','Now shows your next exercise and starts it with one tap. Today lists both rides, stage by stage. Week shows what you have done and what is planned. Tap or swipe to switch.'],
 [['quiz','tech','talk'],'A daily AI quest, explained and read aloud','New questions written by Claude, with today and tomorrow kept on your phone. Every question has a tip, a short explanation and a longer one. The Library keeps every question you have met. Nothing you had before was lost.']];
function showTour(i){const c=TOUR[i];layer(`${brandRow}<p class="kicker">What’s new in version 2 · ${i+1} of ${TOUR.length}</p><div class="tourart">${c[0].map(n=>ico(n,96)).join('')}</div><h1>${esc(c[1])}</h1><p>${esc(c[2])}</p>
  <span class="grow"></span><div class="tourdots" aria-hidden="true">${TOUR.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>
  <button class="main" data-act="tournext" data-i="${i}">${i<TOUR.length-1?'Next':'Start riding'}${GL.arrow}</button>${i<TOUR.length-1?'<button class="btn ghost wide" data-act="tourskip">Skip</button>':''}`)}
function endTour(){if(S){S.tour=DATA;save()}hideLayer();render()}

/* ================= Me and Voice ================= */
let delArm=false,bakArm=false,voiceAll=false;
function viewMe(){const m=D.profiles.find(p=>p.id===S.id)||{};const t=today();const v=S.voice;
  const help=(q,a)=>`<details><summary style="min-height:48px;display:flex;align-items:center;font-weight:600">${q}</summary><p class="small muted" style="padding-bottom:8px">${a}</p></details>`;
  return[`<div class="row" style="margin-top:4px">${avatar(S.name,S.color,'lg')}<div><p class="kicker">Me</p><h1>${esc(S.name||'Me')}</h1></div></div>
  <section class="panel"><h2>Profile</h2><label class="field" for="mename">Name<input type="text" id="mename" value="${esc(S.name)}" maxlength="24" autocomplete="given-name"></label>
   <div class="row">${COLORS.map(c=>`<button class="swatch${S.color===c?' on':''}" style="background:${c}" data-act="mecolor" data-v="${c}" aria-label="Colour ${COLORS.indexOf(c)+1}" aria-pressed="${S.color===c}"></button>`).join('')}</div></section>
  <a class="setrow" href="#voice" style="text-decoration:none;color:inherit"><span class="grow"><b>Voice</b><span class="s">${!Voice.supported()?'Not available in this browser':v.on?'Read aloud is on'+(Voice.has('fa')?'':' · no Persian voice on this phone'):'Read aloud is off'}</span></span>${GL.arrow}</a>
  <section class="panel"><h2>My topics</h2><p class="small muted">Rides, quizzes and the AI quest use only these. Memory games, talking points and calm are always on.</p>
   <div class="topicgrid">${ALLTOPICS.map(x=>topicBtn(x,S.topics.includes(x),'metopic')).join('')}</div></section>
  <section class="panel"><h2>My commute</h2><div class="spread"><span>Ride length</span><div class="seg" role="group" aria-label="Ride length">${[10,20,30].map(x=>`<button aria-pressed="${S.len===x}" data-act="len" data-v="${x}">${x} min</button>`).join('')}</div></div>
   <div class="spread"><span>Daily goal</span><div class="seg" role="group" aria-label="Daily goal">${[100,150,250].map(g=>`<button aria-pressed="${S.goal===g}" data-act="goal" data-v="${g}">${g}</button>`).join('')}</div></div>
   <label class="setrow"><span class="grow"><b>Weekends are optional</b><span class="s">They never break my streak</span></span><input type="checkbox" id="restwk" ${S.rest?'checked':''}></label></section>
  <section class="panel"><h2>New questions</h2><div class="chipsrow">${questChip(t,'Today')}${questChip(addDays(t,1),'Tomorrow')}</div>
   <p class="small muted">${FEED.size?`${FEED.size} pack questions are on this phone, ${[...FEED.values()].filter(x=>S.topics.includes(x.t)&&!met(x.id)).length} of them still new to you.`:'No question packs are on this phone yet.'} The app looks for new packs whenever it has signal, and builds each day’s quest of ${QSIZE} from them. A question you have answered is not asked again; misses come back in your deck.</p>
   <button class="btn" data-act="huntnow" ${online()?'':'disabled'}>Look for new packs${online()?'':' · needs signal'}</button>
   <p class="small muted">${relayReady()?'This copy of the app asks Claude directly. Missing quests download by themselves whenever you open the app with signal.':relayOn()?'Enter the passcode you were given and quests will download by themselves.':'If the packs ever run out, a quest can still be made with one request and one paste in your Claude app.'} Unanswered AI questions are removed after ${KEEPDAYS} days; answered ones are kept for good.</p>
   ${relayOn()?`<label class="field" for="rpass">Claude passcode<input type="text" id="rpass" value="${esc(D.relayPass||'')}" autocomplete="off"></label><button class="btn" data-act="rpsave">Save passcode</button>`:''}
   ${questFor(t)&&questFor(addDays(t,1))?'':`<button class="btn" data-act="getquest" ${online()?'':'disabled'}>Get the daily quests${online()?'':' · needs signal'}</button>`}</section>
  <section class="panel"><h2>People on this phone</h2><p class="small muted">Everything stays on this phone: no accounts, no adverts, no tracking. Each person has their own topics, deck, Library and voice. A PIN stops others opening your profile by mistake.</p>
   <div class="row"><button class="btn" data-act="switch">Switch person</button><button class="btn" data-act="newperson">Add a person</button>${m.pin?`<button class="btn" data-act="pinoff">Remove my PIN</button>`:`<button class="btn" data-act="pinset">Add a PIN</button>`}</div></section>
  ${accessPanel()}
  <section class="panel"><h2>Backup</h2><p class="small muted">A backup holds your progress, deck, voice settings, answer history and answered AI questions. Use it to move to a new phone or to keep your progress safe.${Store.isPersistent()?'':' This browser is in a private mode, so the Library may not be kept: save a backup.'}</p>
   <div class="row"><button class="btn" data-act="backup">Save a backup</button><button class="btn" data-act="restore">Restore from a backup</button></div>
   ${BAK?`<p class="small muted">A copy of your data as it was in version ${esc(BAK.from)} is kept on this phone until ${esc(dlabel(ymd(new Date(BAK.at+30*864e5))))}.</p><button class="btn${bakArm?' danger':''}" data-act="bakrestore">${bakArm?'Tap again to go back to that copy':'Go back to that copy'}</button>`:''}</section>
  ${isStandalone()?'':`<section class="panel"><h2>Install</h2>${installBlock()}</section>`}
  <section class="panel"><h2>How it works</h2>
   ${help('Now, Today and Week','Now shows your next exercise with one Start button. Today lists both rides stage by stage, and you can start either. Week shows the seven days from Monday; tap a day for its programme. Tap the switch at the top or swipe sideways to move between them.')}
   ${help('Tips and explanations','Before you answer, Show a tip gives one line to reason with and halves the XP for that question. After every answer you get a short explanation, and Tell me more opens a longer one. Both are stored on your phone.')}
   ${help('New questions every week','Whenever the app has signal it looks for new question packs and keeps them on your phone. A question you have answered is not asked again; misses come back in your deck. Every question has a level from 1, Warm-up, to 5, Master, and so has each of your topics: right answers without a tip raise it, and harder questions earn more XP.')}
   ${help('Dig deeper','With an access code from the person who shared the app, the Dig deeper button asks Claude for tips and further reading on a question. What comes back is saved in your Library.')}
   ${help('The daily AI quest','Each day Claude writes '+QSIZE+' new questions for your topics and level. The app keeps today’s and tomorrow’s quests on your phone, so you can play in a tunnel. Without a quest, rides use built-in questions and say so.')}
   ${help('The Library','Every question you have met is listed in the Library with your last answer. Search by word, or filter by topic, date, right, wrong and saved. Open one to read it again, try it again or add it to your deck.')}
   ${help('Voice','In Voice you choose an English and a Persian voice from the ones on your phone, the speed, and what is read. Tap a speaker to listen; tap it again to stop. It works with no signal.')}
   ${help('Offline','After the first visit, the whole app works with no signal. Only things marked “needs signal” wait for a connection: new AI quests, extra packs, headlines and Ask Claude.')}
   <button class="btn" data-act="tourshow">Show the What’s new tour</button></section>
  <section class="panel"><h2>Remove my profile</h2><p class="small muted">Deletes your progress from this phone. Save a backup first if you might want it back.</p>
   <button class="btn${delArm?' danger':''}" data-act="delprofile">${delArm?'Tap again to delete for good':'Delete my profile'}</button></section>
  <p class="note center">Commute Quest ${VERSION} · Free and open source · <a href="${esc(srcUrl())}" target="_blank" rel="noopener">source</a></p>`,
  mainBtn('sharecard','Share the app','',false)]}
function viewVoice(){const v=S.voice,sup=Voice.supported();
  const voices=lang=>{const l=Voice.list(lang),cur=Voice.pick(lang,v);if(!l.length)return `<div class="setrow dash"><b>No ${lang==='fa'?'Persian':'English'} voice on this phone</b><span class="s">Speaker buttons stay hidden on ${lang==='fa'?'Persian':'English'} text until ${lang==='fa'?'a Persian':'an English'} voice is installed in the phone’s settings.</span></div>`;
    const show=voiceAll||l.length<=6?l:l.filter((x,i)=>i<5||x===cur);
    return show.map(x=>{const sel=cur&&x.voiceURI===cur.voiceURI;return `<div class="setrow${sel?' on':''}" style="padding-inline-end:8px"><label class="grow row" style="flex-wrap:nowrap;gap:12px;min-height:48px"><input type="radio" name="v${lang}" value="${esc(x.voiceURI)}" ${sel?'checked':''}><span><b style="font-size:.9375rem">${esc(x.name)}</b><span class="s">${esc(Voice.describe(x))}</span></span></label><button class="link" data-act="vsample" data-l="${lang}" data-u="${esc(x.voiceURI)}">${GL.play}&nbsp;Play sample</button></div>`}).join('')+(show.length<l.length?`<button class="btn ghost" data-act="vall">Show all ${l.length} voices</button>`:'')};
  return[`<div class="row" style="flex-wrap:nowrap;gap:12px;margin-top:4px"><a class="round" href="#me" aria-label="Back to Me">${GL.back}</a><h1 style="font-size:1.75rem">Voice</h1></div>
  ${sup?'':'<div class="setrow dash"><b>This browser cannot read aloud</b><span class="s">Voice needs a browser with speech built in, such as Safari on iPhone or Chrome on Android.</span></div>'}
  <label class="setrow"><span class="grow"><b>Read aloud</b><span class="s">Uses voices on this phone. Works offline.</span></span><input type="checkbox" id="von" ${v.on?'checked':''} ${sup?'':'disabled'}></label>
  <fieldset><legend>English voice</legend>${voices('en')}</fieldset>
  <fieldset><legend>Persian voice</legend>${voices('fa')}</fieldset>
  <fieldset><legend>Speed</legend><div class="grid3">${[.8,1,1.2].map(r=>`<label class="optrow c${v.rate===r?' on':''}"><input type="radio" name="vrate" value="${r}" ${v.rate===r?'checked':''} style="width:18px;height:18px">${r}x</label>`).join('')}</div></fieldset>
  <fieldset><legend>What is read</legend><div class="grid2">${[['q','Question'],['o','Options'],['a','Answer'],['x','Explanations']].map(o=>`<label class="optrow"><input type="checkbox" data-read="${o[0]}" ${v.read[o[0]]?'checked':''} style="width:20px;height:20px">${o[1]}</label>`).join('')}</div></fieldset>
  <label class="setrow"><span class="grow"><b>Read automatically</b><span class="s">Starts when a question appears</span></span><input type="checkbox" id="vauto" ${v.auto?'checked':''}></label>
  <p class="note center">Saved for this profile only</p>`,'']}

/* ================= offline and updates (US-1.9, US-2.8) ================= */
let SWREG=null;
function updateBanner(sw){if($('#updbar'))return;const t=document.createElement('div');t.className='toast';t.id='updbar';t.innerHTML='<span>A new version is ready</span><button class="btn primary">Update</button>';t.querySelector('button').onclick=()=>sw.postMessage('skip');$('#toasts').appendChild(t)}
function registerSW(){if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
  navigator.serviceWorker.register('sw.js').then(reg=>{SWREG=reg;if(reg.waiting&&navigator.serviceWorker.controller)updateBanner(reg.waiting);
    reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller)updateBanner(nw)})})}).catch(()=>{});
  /* Reload only for an update. On a first visit the page gains its offline copy without a reload, so nobody loses what they were typing in setup. */
  let had=!!navigator.serviceWorker.controller,reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had){had=true;return}if(reloading)return;reloading=true;location.reload()})}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;if(OB&&OB.step===0)renderOB();else if(S&&view==='me')render()});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;toast('Installed. Open it from your Home Screen.');if(OB)renderOB();else if(S)render()});
/* Back at the front or back online: look for a new version and fetch any missing quest (FR-1.05). */
function wake(){if(SWREG&&online())try{SWREG.update()}catch(e){}if(S){ensureQuests();hunt();if(!G&&!OB)render()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wake();else Voice.stop()});
window.addEventListener('online',wake);
window.addEventListener('offline',()=>{if(S&&!G)render();else renderTop()});

/* ================= taps ================= */
const PLAY={match:()=>runMatch(),pairs:()=>runPairs(),faquiz:()=>faQuiz(6),proverb:()=>runProverb(),poem:()=>poemQuiz(3),digits:()=>runDigits(),corsi:()=>runCorsi(),anagram:()=>runAnagram(4),estimate:()=>runEstimate(),talk:()=>runTalk(),breathe:()=>runBreathe(null,2),review:()=>runReview(null,20)};
function setHV(v){HV=v;HD=null;render();$('#scroller').scrollTop=0}
document.addEventListener('click',e=>{if(e.target.closest('#cele')){endCele();return}
  const t=e.target.closest('[data-act]');if(!t||t.disabled)return;const a=t.dataset.act;
  switch(a){
  case 'close':rideMode=false;return closeSheet();
  case 'cont':{const f=G&&G.onDone;Voice.stop();if(G){G.timers.forEach(clearTimeout)}G=null;$('#sheet').classList.remove('on');if(f)return f();save();render();return playCele()}
  case 'pick':return pickAns(+t.dataset.k);
  case 'tip':return toggleTip();
  case 'nextq':return nextQ();
  case 'more':{const st=G&&G.quiz;if(!st)return;const top=$('#shBody').scrollTop;st.more=!st.more;paintA();$('#shBody').scrollTop=top;return}
  case 'say':return sayNow(t.dataset.k);
  case 'ask':t.disabled=true;return tellMore(t.dataset.q);
  case 'todeck':{const id=G&&(G.lib||(G.quiz&&G.quiz.items[G.quiz.i].id));const it=id&&itemById(id);if(!it)return;deckAdd(it);if(it.qfa&&S.deck[id]){S.deck[id].ffa=it.qfa;S.deck[id].f=it.q}save();toast('Added to your deck · due tomorrow');t.disabled=true;t.textContent='In your deck';return}
  case 'flag':{const id=G&&(G.lib||(G.quiz&&G.quiz.items[G.quiz.i].id));if(!id)return;flagItem(id);if(G.lib)return closeSheet();t.remove();return}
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
  case 'talkdone':{const f=G.onDone;if(f){addXP('social',5);finish('Talking point',ico('talk',110),['Try it on someone before tonight.'])}else closeSheet();return}
  case 'reveal':G.r.show=true;return drawCard();
  case 'got':return gradeCard(true);
  case 'again':return gradeCard(false);
  case 'headline':return runHeadline();
  case 'hlgo':return headlineGo();
  case 'hlquiz':{const it=G.hl;return runQuiz('Headline quiz',[it])}
  case 'hlnew':closeSheet();return runHeadline();
  case 'pack':return packSheet(t.dataset.t);
  case 'playpack':return playPack(t.dataset.k);
  case 'getquest':return questSheet();
  case 'quiz':{const tp=t.dataset.t;if(tp==='fa')return faQuiz(5);if(tp==='poet')return poemQuiz(3);return runQuiz('Quick quiz · '+(tp==='mix'?'Mixed':TOP[tp].n),pickItems(tp==='mix'?['people','sport','music','tech','arch','know','week','poet']:[tp],5))}
  case 'play':return PLAY[t.dataset.g]&&PLAY[t.dataset.g]();
  case 'stage':{rideMode=false;const k=t.dataset.k||kind();if(k!==kind()){day().kind=k;save()}return runStage(t.dataset.id,k)}
  case 'start':return startRide(t.dataset.k||nextUp().k);
  case 'hv':return setHV(t.dataset.v);
  case 'openday':weekScroll=$('#scroller').scrollTop;HD=t.dataset.d;render();$('#scroller').scrollTop=0;return;
  case 'hvback':HD=null;HV='week';render();$('#scroller').scrollTop=weekScroll;return;   /* FR-2.03: back to Week at the same place */
  case 'tab':location.hash='#'+t.dataset.v;return;
  case 'len':S.len=+t.dataset.v;save();return render();
  case 'goal':S.goal=+t.dataset.v;save();return render();
  case 'review':return runReview(null,20);
  case 'df':deckFilter=t.dataset.t;return render();
  case 'lf':LF.f=t.dataset.v;return render();
  case 'libopen':return libOpen(t.dataset.id);
  case 'libtry':{const it=itemById(t.dataset.id);if(it)runQuiz('Try again',[it]);return}
  case 'libwrong':{const its=[...LIB.values()].filter(r=>r.lastOk===false&&!r.flagged).map(r=>itemById(r.id)).filter(it=>it&&it.o&&it.o.length>=3).slice(0,8);return runQuiz('Practice',shuffle(its))}
  case 'sharecard':return shareCard();
  case 'layerclose':return hideLayer();
  case 'tournext':{const i=+t.dataset.i;return i<TOUR.length-1?showTour(i+1):endTour()}
  case 'tourskip':return endTour();
  case 'newsdone':if(S){S.news=NEWS;save()}hideLayer();return render();
  case 'dig':return digDeeper(t.dataset.id);
  case 'acsave':return accessSave();
  case 'huntnow':t.disabled=true;t.textContent='Looking…';return hunt(true).then(n=>{if(!n)toast('No new packs yet. New ones arrive each week.');if(S&&view==='me'&&!G)render()});
  case 'tourshow':return showTour(0);
  case 'vsample':Voice.sample(t.dataset.l,t.dataset.u,S.voice);return;
  case 'vall':voiceAll=true;return render();
  case 'obnext':{const o=OB;if(o.step===0){D.welcomed=true;saveDevice()}if(o.step===1){o.name=($('#obname').value||'').trim();if(!o.name){$('#obname').focus();return}}
    if(o.step===2&&!o.topics.length){$('#obmsg').textContent='Pick at least one topic.';return}o.step++;return renderOB()}
  case 'obback':if(OB.step===1){const n=$('#obname');if(n)OB.name=n.value}OB.step--;return renderOB();
  case 'obcancel':OB=null;hideLayer();if(S)return render();return showPicker();
  case 'obcolor':{const n=$('#obname');if(n)OB.name=n.value;OB.color=t.dataset.v;return renderOB()}
  case 'obtopic':{const v=t.dataset.v,l=OB.topics;OB.topics=l.includes(v)?l.filter(x=>x!==v):l.concat(v);return renderOB()}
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
    const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=name;document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(l.href);l.remove()},500);return}
  case 'bakrestore':{if(!BAK)return;if(!bakArm){bakArm=true;return render()}bakArm=false;const id=S.id;writeLS(pkey(id),BAK.state);S=null;return openProfile(id,true).then(()=>toast('Back to your data from version '+BAK.from))}
  case 'shareapp':{const url=appUrl();const text='Turn your commute into a daily brain game: quizzes, puzzles, memory challenges and fun facts. Free, no sign-up.';
    if(navigator.share){navigator.share({title:'Commute Quest',text,url}).catch(()=>{});return}navigator.clipboard.writeText(url).then(()=>toast('Link copied'),()=>{});return}
  case 'mecolor':S.color=t.dataset.v;save();return render();
  case 'metopic':{const v=t.dataset.v;if(S.topics.includes(v)){if(S.topics.length===1){toast('Keep at least one topic');return}S.topics=S.topics.filter(x=>x!==v)}else S.topics.push(v);save();return render()}
  case 'rpsave':D.relayPass=($('#rpass').value||'').trim();saveDevice();toast('Passcode saved');render();ensureQuests();return;
  case 'delprofile':{if(!delArm){delArm=true;return render()}const id=S.id;try{localStorage.removeItem(pkey(id))}catch(x){}Store.wipe(id).catch(()=>{});D.profiles=D.profiles.filter(p=>p.id!==id);if(D.last===id)D.last=null;saveDevice();S=null;delArm=false;$('#app').innerHTML='';$('#cta').innerHTML='';
    if(D.profiles.length)return showPicker();return newPerson()}
  case 'cpcopy':{const p=G&&G.cp&&G.cp.prompt;if(!p)return;navigator.clipboard.writeText(p).then(()=>toast('Copied. Paste it into Claude.'),()=>toast('Could not copy. Use Open Claude instead.'));return}
  case 'cpgo':{const v=($('#cpin').value||'').trim();if(!v){$('#cpin').focus();return}return G.cp&&G.cp.onText(v)}
  case 'hlplain':{const h=($('#hl').value||'').trim(),n=($('#hlb').value||'').trim();if(!h||!n)return;S.deck['hn'+hash(h)]={f:h,ffa:'',b:n,bfa:false,x:'',t:'week',box:1,due:addDays(today(),1)};S.heads.unshift({d:today(),title:h.slice(0,80),summary:n,talk:''});S.heads=S.heads.slice(0,30);S.stats.heads++;addXP('people',8);emit('head');save();toast('Card saved · due tomorrow');return closeSheet()}
  case 'addcard':{const f=($('#nf').value||'').trim(),b=($('#nb').value||'').trim();if(!f||!b)return;const isfa=/[؀-ۿ]/.test(f);S.deck['u'+Date.now()]={f:isfa?'':f,ffa:isfa?f:'',b,bfa:/[؀-ۿ]/.test(b),x:'',t:'mine',box:1,due:addDays(today(),1)};save();toast('Card added · due tomorrow');return render()}
  }});
document.addEventListener('input',e=>{if(!S)return;if(e.target.id==='libq'){LF.q=e.target.value;const l=libList();$('#liblist').innerHTML=libRows(l);$('#libcount').textContent=l.length+' question'+(l.length===1?'':'s')}});
document.addEventListener('change',e=>{if(!S)return;const el=e.target,v=S.voice;
  if(el.id==='restwk'){S.rest=el.checked;save();render()}
  else if(el.id==='mename'){const x=el.value.trim();if(x){S.name=x;save();renderTop()}}
  else if(el.id==='libt'){LF.t=el.value;render()}
  else if(el.id==='libd'){LF.d=el.value;render()}
  else if(el.id==='von'){v.on=el.checked;if(!v.on)Voice.stop();save();render()}
  else if(el.id==='vauto'){v.auto=el.checked;save()}
  else if(el.name==='ven'||el.name==='vfa'){v[el.name.slice(1)]=el.value;save();render()}
  else if(el.name==='vrate'){v.rate=+el.value;save();render()}
  else if(el.dataset&&el.dataset.read){v.read[el.dataset.read]=el.checked;save()}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='dg')checkDigits();else if(e.target.id==='est')checkEst()});
/* FR-2.02: a sideways swipe on the home screen moves to the neighbouring view. */
let sw0=null;
document.addEventListener('touchstart',e=>{sw0=(S&&view==='ride'&&!HD&&!G&&e.touches.length===1&&e.target.closest&&e.target.closest('#scroller'))?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!sw0)return;const c=e.changedTouches[0],dx=c.clientX-sw0[0],dy=c.clientY-sw0[1];sw0=null;if(Math.abs(dx)<70||Math.abs(dy)>50)return;
  const i=HVS.indexOf(HV)+(dx<0?1:-1);if(i>=0&&i<HVS.length)setHV(HVS[i])},{passive:true});
TOP.mine={n:'Mine',sk:'know'};
function route(){const h=(location.hash||'').slice(1);const v=['ride','arcade','deck','library','progress','me','voice'].includes(h)?h:'ride';
  if(v==='ride'&&view==='ride'&&HD){HD=null}view=v;delArm=false;bakArm=false;Voice.stop();render();$('#scroller').scrollTop=0}
window.addEventListener('hashchange',()=>{if(S)route()});
function start(){buildShell();Voice.init(()=>{if(S&&!G&&(view==='voice'||view==='me'))render()});registerSW();
  if(!D.profiles.length)return newPerson();
  if(D.profiles.length===1&&!D.profiles[0].pin)return openProfile(D.profiles[0].id);
  showPicker()}
start();
