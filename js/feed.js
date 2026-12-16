/* Commute Quest 2.1: the hunt for new question packs, levels per topic, picking without repeats, the small rewards
   on screen, and Dig deeper for people who hold an access code. */
'use strict';
/* ================= the hunt (US-3.1) =================
   Packs are published on the app's own site under feed/. The list is feed/index.json. A pack is downloaded once,
   checked on the phone, and stored for everyone on this phone. Nothing here needs a key or an account. */
const FEED=new Map();const FEEDPACKS=[];let feedReady=false;
const FEEDPID='*feed',HUNTGAP=10*60*1000;
const LVN=['','Warm-up','Steady','Sharp','Tough','Master'];
const wikiSearch=t=>'https://en.wikipedia.org/w/index.php?search='+encodeURIComponent(t);
/* FR-3.03: the same rules as for a question written by Claude, plus a level. A reading link is kept only when it is a
   plain title (opened as a search) or an https address. */
function checkPack(arr){const out=[],seen=new Set();if(!Array.isArray(arr))return out;const s=v=>typeof v==='string'?v.trim():typeof v==='number'?String(v):'';
  for(const r of arr){if(!r||typeof r!=='object')continue;const q=s(r.q),qfa=s(r.qfa),a=s(r.a),tip=s(r.tip),x=s(r.x),more=s(r.more),t=s(r.t),lv=Math.round(Number(r.lvl));
    if(!q||!a||!tip||!x||!more||!Array.isArray(r.o)||!ALLTOPICS.includes(t)||!(lv>=1&&lv<=5))continue;
    const na=normQ(a),o=[];for(const w of r.o){const v=s(w),nv=normQ(v);if(!v||!nv||nv===na||o.some(y=>normQ(y)===nv))continue;o.push(v)}
    if(o.length<3||!na)continue;if(na.length>=3&&normQ(tip).includes(na))continue;if(q.length>400||a.length>140)continue;
    const key=normQ(qfa+' '+q);if(!key||seen.has(key))continue;seen.add(key);
    const read=[];for(const l of Array.isArray(r.read)?r.read:[]){const ti=s(l&&l.t).slice(0,90),u=s(l&&l.u);if(!ti)continue;read.push({t:ti,u:/^https:\/\/[^\s"<>]+$/.test(u)?u:wikiSearch(ti)});if(read.length>=3)break}
    out.push({id:'f'+hash(key).toString(36),src:'ai',feed:1,t,q,qfa,a,o:o.slice(0,3),optfa:!!r.optfa,tip:tip.slice(0,300),x:x.slice(0,500),more:more.slice(0,2000),lvl:lv,
      era:r.era==='recent'||r.era==='historic'?r.era:'',g:s(r.g).slice(0,40),read})}
  return out}
async function loadFeed(){if(feedReady)return;try{const recs=await Store.byPid('q',FEEDPID);
    for(const r of recs){if(!r||!Array.isArray(r.items)||FEEDPACKS.includes(r.pack))continue;FEEDPACKS.push(r.pack);for(const it of r.items)if(it&&it.id)FEED.set(it.id,it)}}catch(e){}
  feedReady=true}
const HUNT={busy:false,at:0};
/* FR-3.02, FR-3.04, FR-3.06, NFR-26. Runs in the background; a failure changes nothing and the next connection tries again. */
async function hunt(force){if(HUNT.busy||!feedReady||!online()||location.protocol==='file:')return 0;if(!force&&Date.now()-HUNT.at<HUNTGAP)return 0;
  HUNT.busy=true;HUNT.at=Date.now();let got=0;const by={};
  try{const res=await fetch('feed/index.json?t='+Date.now(),{cache:'no-store'});if(!res.ok)throw new Error('no list');const idx=await res.json();
    for(const p of Array.isArray(idx.packs)?idx.packs:[]){if(!p||typeof p.id!=='string'||FEEDPACKS.includes(p.id)||!/^feed\/[\w.-]+\.json$/.test(p.file||''))continue;
      try{const r=await fetch(p.file+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)continue;const j=await r.json();const raw=Array.isArray(j.items)?j.items:[];const items=checkPack(raw);
        if(!items.length||items.length<raw.length/2)continue;   /* a pack that is mostly broken is refused whole */
        await Store.put('q',{k:FEEDPID+'|'+p.id,pid:FEEDPID,pack:p.id,date:String(p.date||''),items});FEEDPACKS.push(p.id);
        for(const it of items)if(!FEED.has(it.id)){FEED.set(it.id,it);got++;by[it.t]=(by[it.t]||0)+1}}catch(e){}}}
  catch(e){HUNT.at=0}finally{HUNT.busy=false}
  if(got){const d=today(),f=D.finds&&D.finds.d===d?D.finds:{d,n:0,t:{}};f.n+=got;for(const t in by)f.t[t]=(f.t[t]||0)+by[t];D.finds=f;saveDevice();
    if(S){toast(got+' new question'+(got===1?'':'s')+' found');ensureQuests().then(()=>{if(S&&view==='ride'&&!G)render()});if(view==='ride'&&!G)render()}}
  return got}
/* FR-3.05: what the hunt found today. */
function freshStrip(){const f=D.finds;if(!f||f.d!==today()||!f.n)return '';const ts=Object.keys(f.t).filter(t=>S.topics.includes(t)).sort((a,b)=>f.t[b]-f.t[a]).slice(0,4);
  return `<div class="fresh" role="status"><span class="spark" aria-hidden="true"></span><div class="grow"><b>${f.n} new question${f.n===1?'':'s'} found today</b><span>${ts.map(t=>esc((TOP[t]||TOP.know).n)+' '+f.t[t]).join(' · ')}</span></div></div>`}

/* ================= levels (US-3.5) ================= */
const rkey=t=>t==='week'?'people':t;
function lvOf(it){if(it.lvl)return it.lvl;const id=it.id||'';return /^(wr|c)\d/.test(id)||it.t==='arch'?2:1}   /* FR-3.15: built-in questions are level 1 or 2 */
function rating(t){const v=S&&S.lvl?S.lvl[rkey(t)]:null;return typeof v==='number'?Math.min(5,Math.max(1,v)):1}
const tier=t=>Math.floor(rating(t)+1e-9);
/* FR-3.16: a right answer at or above the person's level, without a tip, moves them up fastest. */
function rate(it,ok,tip){const t=rkey(it.t);if(!ALLTOPICS.includes(t))return;const r=rating(t),L=lvOf(it),T=Math.floor(r+1e-9);
  const d=ok?(L>=T?(tip?.03:.07):.02):(L<=T?-.04:-.01);const n=Math.min(5,Math.max(1,Math.round((r+d)*100)/100));S.lvl[t]=n;
  const T2=Math.floor(n+1e-9);if(T2>T&&T2>(S.lvlTop[t]||1)){S.lvlTop[t]=T2;cele({type:'tier',t,n:T2})}}
/* FR-3.20: on update, history decides where each topic starts. */
function seedLevels(){for(const t of ALLTOPICS){if(typeof S.lvl[t]==='number')continue;let n=0,ok=0;for(const r of LIB.values())if(rkey(r.t)===t){n+=r.n;ok+=r.okn}S.lvl[t]=n>=10&&ok/n>=.7?2:1;S.lvlTop[t]=S.lvl[t]}}
const lvChip=it=>{const L=lvOf(it);return `<span class="pill lv l${L}">Level ${L} · ${LVN[L]}</span>`};
function levelsRow(){const ts=ALLTOPICS.filter(t=>S.topics.includes(t));
  return `<section class="levels" aria-label="Your level in each topic">${ts.map(t=>{const r=rating(t),T=tier(t),pct=T>=5?100:Math.round((r-T)*100);
    return `<div class="lvrow">${ico(TICON[t]||'quiz',30)}<span class="n">${esc((TOP[t]||TOP.know).n)}</span><span class="bar" role="img" aria-label="Level ${T}, ${LVN[T]}, ${pct}% of the way to the next"><i style="width:${pct}%"></i></span><span class="l l${T}">${T} · ${LVN[T]}</span></div>`}).join('')}</section>`}

/* ================= picking without repeats (US-3.2, US-3.4, US-3.5) ================= */
const met=id=>!!S.seen[id]||answered(id);
function reserved(){const s=new Set(),t=today();for(const q of QUESTS)if(q.date>=t||q.kind!=='daily')for(const id of q.ids)if(AIQ.has(id)&&!answered(id))s.add(id);return s}
/* Everything that could be asked in one topic, built-in and from packs. A built-in word or couplet is only made into a
   question when it is picked, because its wrong options are drawn at that moment. */
function candidates(t,feedOnly){const out=[];
  if(!feedOnly){
    if(t==='fa')for(let i=0;i<W.length;i++){out.push({id:'w'+i,lvl:1,g:'w'+i,mk:()=>wordItem(i,false)});out.push({id:'wr'+i,lvl:2,g:'w'+i,mk:()=>wordItem(i,true)})}
    if(t==='poet')for(let i=0;i<C.length;i++){out.push({id:'cp'+i,lvl:1,g:'c'+i,mk:()=>coupletItems(i)[1]});out.push({id:'c'+i,lvl:2,g:'c'+i,mk:()=>coupletItems(i)[0]})}
    for(const it of ITEMS)if(it.t===t)out.push({id:it.id,lvl:lvOf(it),g:'',era:'',mk:()=>it})}
  for(const it of FEED.values())if(it.t===t)out.push({id:it.id,lvl:it.lvl,g:it.g||'',era:it.era||'',mk:()=>it});
  return out}
let REPLAY=false;
/* FR-3.13: answered questions are left out. FR-3.17: about 60% at the person's level, 25% one above, 15% below, and
   the nearest level when one has run dry. FR-3.09: recent and historic alternate. FR-3.10: one subject is not asked
   twice running. FR-3.14: only when nothing new is left does a round replay old questions, and it says so. */
function pickItems(topics,n,prefer,o={}){REPLAY=false;const ts=o.exact?topics.filter(t=>S.topics.includes(rkey(t))):onTopics(topics);const res=reserved(),by={},old={};
  for(const t of ts){const all=candidates(t,o.feedOnly).filter(c=>!S.flag[c.id]&&!res.has(c.id));by[t]=all.filter(c=>!met(c.id));old[t]=all.filter(c=>met(c.id))}
  let order=shuffle(ts);if(prefer)order=order.filter(t=>prefer.includes(t)).concat(order.filter(t=>!prefer.includes(t)));
  const out=[],gs=[],era={};let ti=0,lastG='';
  const take=(pool,t,score)=>{let best=null,bs=1e9;for(const c of pool[t]){const s=score(c)+(c.g&&c.g===lastG?6:0)+(c.g&&gs.includes(c.g)?3:0)+Math.random();if(s<bs){bs=s;best=c}}
    pool[t]=pool[t].filter(c=>c!==best);if(best.era)era[t]=best.era;lastG=best.g||'';gs.push(best.g||'');out.push(best.mk())};
  while(out.length<n){const live=order.filter(t=>by[t].length);if(!live.length)break;const t=live[ti++%live.length],T=tier(t),r=Math.random();
    const want=r<.6?T:r<.85?Math.min(5,T+1):Math.max(1,T-1),we=era[t]==='recent'?'historic':era[t]==='historic'?'recent':'';
    take(by,t,c=>Math.abs(c.lvl-want)*2+(c.lvl>want?.5:0)+(we&&c.era&&c.era!==we?1.5:0))}
  if(out.length<n&&!o.noReplay){const last=c=>{const r=LIB.get(c.id);return r&&r.last?r.last:'0'};
    while(out.length<n){const live=order.filter(t=>old[t].length);if(!live.length)break;const t=live[ti++%live.length];REPLAY=true;
      const oldest=old[t].map(last).sort()[0];take(old,t,c=>last(c)===oldest?0:4)}}
  return out}
const REPLAYNOTE='You have answered every question in these topics. New ones arrive each week, so this round is a replay.';
/* FR-3.07: a daily quest built from pack questions, with nothing to paste. */
async function feedQuest(d){if(!FEED.size)return false;const items=pickItems([...new Set(questTopics(d,QSIZE))],QSIZE,null,{feedOnly:true,noReplay:true,exact:true});
  if(items.length<MINVALID)return false;await storeQuest(d,items,'feed','daily');return true}

/* ================= small rewards on screen (US-3.8) ================= */
const CHEER=['Sharp.','Spot on.','Nailed it.','Exactly right.','Well remembered.','Bravo. آفرین!','That one was not easy.','Clean.','You knew it.'];
const SOFT=['Now you know.','Close. It will come back in your deck.','A good one to miss once.','Worth learning.','That catches most people.','Next time it is yours.'];
const lastSaid={};
function sayOne(list,k){let i=Math.floor(Math.random()*list.length);if(i===lastSaid[k])i=(i+1)%list.length;lastSaid[k]=i;return list[i]}
function cheerLine(ok,it){const c=G?G.combo:0;if(!ok)return sayOne(SOFT,'s');return sayOne(CHEER,'c')+(c>=3?` ${c} in a row.`:'')+(lvOf(it)>tier(it.t)?' Above your level.':'')}
/* FR-3.28 */
function comboBar(){const c=G?G.combo:0;if(c<2)return '';const m=mult(),nx=c<3?3:c<5?5:c<8?8:0;
  return `<div class="combo${c>=3?' hot':''}" role="status"><span class="pips" aria-hidden="true">${[0,1,2,3,4,5,6,7].map(i=>`<i class="${i<c?'on':''}"></i>`).join('')}</span><b>${c} in a row</b>${m>1?`<span class="pill solid">×${m} XP</span>`:''}${nx?`<span class="small muted">${nx-c} more for ×${nx===3?1.5:nx===5?2:2.5}</span>`:''}</div>`}
/* FR-3.29: twelve sparks thrown outwards from the tick. Not drawn under Reduce Motion. */
function sparks(){if(reduced())return '';let h='';for(let i=0;i<12;i++){const a=i*30+Math.round(Math.random()*18),d=46+Math.round(Math.random()*34);h+=`<i style="--a:${a}deg;--d:${d}px;--c:${i%3===0?'var(--cyan)':'var(--lime)'}"></i>`}return `<span class="sparks" aria-hidden="true">${h}</span>`}
/* FR-3.30: the ring fills towards the day's XP goal. */
function goalRing(){const g=S.goal||150,xp=day().xp||0,p=Math.min(1,xp/g),R=34,CIR=2*Math.PI*R,s=streak();
  return `<section class="goal" aria-label="Today"><svg viewBox="0 0 84 84" width="84" height="84" role="img" aria-label="${xp} of ${g} XP today"><circle cx="42" cy="42" r="${R}" class="trk"/><circle cx="42" cy="42" r="${R}" class="arc${p>=1?' full':''}" stroke-dasharray="${CIR.toFixed(1)}" stroke-dashoffset="${(CIR*(1-p)).toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="40" text-anchor="middle" class="n">${xp}</text><text x="42" y="54" text-anchor="middle" class="u">of ${g} XP</text></svg>
   <div class="grow"><b>${p>=1?'Goal reached. Everything now is a bonus.':xp?`${g-xp} XP to today’s goal`:'Today’s goal: '+g+' XP'}</b><span>${s>=1?`${s}-day streak`:'Play today to start a streak'}${S.bestRide?` · best ride ${S.bestRide} right`:''}</span></div></section>`}
/* FR-3.31: stars for a finished ride, from the share of right answers. */
function rideStars(k){const D0=day(),a=(D0.rs&&D0.rs[k])||[0,0],n=a[1],ok=a[0],st=!n?2:ok/n>=.85?3:ok/n>=.55?2:1;let best=false;
  if(n>=5&&ok>(S.bestRide||0)){S.bestRide=ok;best=true}
  return{st,ok,n,best,html:`<div class="stars s${st}" role="img" aria-label="${st} of 3 stars">${[1,2,3].map(i=>`<i class="${i<=st?'on':''}">${GL.star}</i>`).join('')}</div>${n?`<p class="muted">${ok} of ${n} right${best?' · <b class="lime">a personal best</b>':''}</p>`:''}`}}

/* ================= Dig deeper (US-3.6) =================
   Shown only to a person whose access code the relay has accepted. The relay holds the host's API key and the list of
   codes; neither is ever in the app. What comes back is saved with the question in the Library and opens offline. */
const digOn=()=>relayOn()&&!!(S&&S.access);
async function relayPost(payload,ms=20000){const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),ms);
  try{const r=await fetch(CFG.relayUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),signal:ctl.signal});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return j}finally{clearTimeout(timer)}}
function digErr(e){const m=String(e&&e.message||'');return /code/i.test(m)?'That access code is not accepted. Check it in Me.':/limit|429/i.test(m)?'Today’s Dig deeper allowance for this code is used up. Try tomorrow.':'Could not reach Claude. Check your signal and try again.'}
async function accessSave(){const el=$('#acode'),msg=$('#acmsg'),code=(el&&el.value||'').trim();if(!msg)return;
  if(!code){S.access='';save();toast('Access code removed');return render()}
  if(!relayOn()){msg.textContent='Dig deeper is not switched on in this copy of the app.';return}
  if(!online()){msg.textContent='Checking a code needs signal.';return}
  msg.textContent='Checking…';try{await relayPost({kind:'access',code});S.access=code;save();toast('Access code accepted. Dig deeper is on.');render()}catch(e){if($('#acmsg'))$('#acmsg').textContent=digErr(e)}}
function accessPanel(){return `<section class="panel"><h2>Dig deeper access</h2>
  ${relayOn()?`<p class="small muted">${S.access?'Your code is accepted. After each answer, and on any question in the Library, Dig deeper gives tips and further reading from Claude.':'With an access code from the person who shared this app, a Dig deeper button gives tips and further reading from Claude on any question.'}</p>
   <label class="field" for="acode">Access code<input type="text" id="acode" value="${esc(S.access||'')}" autocomplete="off" autocapitalize="characters" maxlength="40"></label>
   <p class="small warn" id="acmsg" role="status"></p><button class="btn" data-act="acsave">${S.access?'Change code':'Check code'} · needs signal</button>`
  :'<p class="small muted">Dig deeper is not switched on in this copy of the app. It needs the host to set up the relay and hand out access codes. Every new question still has a further-reading link under Tell me more.</p>'}</section>`}
function checkDig(j){const s=v=>typeof v==='string'?v.trim():'';if(!j||typeof j!=='object')return null;const d={at:today(),why:s(j.why).slice(0,700),remember:s(j.remember).slice(0,400),related:s(j.related).slice(0,500),read:[]};
  for(const r of Array.isArray(j.read)?j.read:[]){const t=s(r&&r.title).slice(0,90);if(t)d.read.push({t,n:s(r.note).slice(0,200)});if(d.read.length>=3)break}
  return d.why&&d.read.length?d:null}
/* FR-3.24: a reading suggestion opens as a search for its title, so a mistaken address can never be shown. */
function digHtml(d){return `<p class="label">Dig deeper · from Claude</p><h3>Why it matters</h3><p>${mixedBlock(d.why)}</p>${d.remember?`<h3>Remember it by</h3><p>${mixedBlock(d.remember)}</p>`:''}${d.related?`<h3>Related</h3><p>${mixedBlock(d.related)}</p>`:''}
  <h3>Go further</h3><ul class="reads">${d.read.map(r=>`<li><a href="${esc(wikiSearch(r.t))}" target="_blank" rel="noopener">${esc(r.t)}</a>${r.n?`<span>${esc(r.n)}</span>`:''}</li>`).join('')}</ul><p class="note">Links need signal · saved in your Library</p>`}
function digBtn(id){const r=LIB.get(id);if(r&&r.dig)return `<button class="btn dig wide" data-act="dig" data-id="${esc(id)}">Dig deeper · saved</button>`;if(!digOn())return '';
  return online()?`<button class="btn dig wide" data-act="dig" data-id="${esc(id)}">Dig deeper</button>`:'<button class="btn dash wide" disabled>Dig deeper · needs signal</button>'}
let DIGBUSY=false;
async function digDeeper(id){const it=itemById(id),r=LIB.get(id);if(!it||!r)return;let box=$('#digbox');
  if(!box){box=document.createElement('section');box.className='xcard digbox';box.id='digbox';const at=$('#digslot');if(at)at.replaceWith(box);else $('#gb').appendChild(box)}
  const seen=()=>{if(box.scrollIntoView)box.scrollIntoView({block:'nearest'})};
  if(r.dig){box.innerHTML=digHtml(r.dig);return seen()}
  if(!digOn()||!online()||DIGBUSY)return;DIGBUSY=true;box.innerHTML='<p class="label">Dig deeper · from Claude</p><p class="muted">Asking Claude. This takes about ten seconds.</p>';seen();
  try{const j=await relayPost({kind:'dig',code:S.access,item:{topic:(TOP[it.t]||TOP.know).n,q:it.q,qfa:it.qfa||'',a:it.a,o:it.o.slice(0,3),x:it.x||''},ans:r.lastAns||'',ok:!!r.lastOk,level:tier(it.t)});
    const d=checkDig(typeof j.dig==='object'&&j.dig?j.dig:parseJSON(j.text));if(!d)throw new Error('empty');
    const rec=LIB.get(id);if(rec){rec.dig=d;Store.put('lib',rec).catch(()=>storeTrouble())}
    const b=$('#digbox');if(b){b.innerHTML=digHtml(d);document.querySelectorAll('[data-act="dig"]').forEach(x=>{x.textContent='Dig deeper · saved'})}}
  catch(e){const b=$('#digbox');if(b)b.innerHTML=`<p class="label">Dig deeper</p><p class="warn">${esc(digErr(e))}</p>`}
  finally{DIGBUSY=false}}
/* FR-3.27: every pack question has something to read, for everyone. */
function readLinks(it){const l=it.read||[];if(!l.length)return '';return `<p class="readmore"><span class="label">Read more · needs signal</span>${l.map(r=>`<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)}</a>`).join('')}</p>`}

/* ================= What's new in 2.1 (FR-3.32) ================= */
const NEWS='2.1';
function showNews(){layer(`${brandRow}<p class="kicker">What’s new in version 2.1</p><div class="tourart">${ico('tech',96)}${ico('poetry',96)}${ico('arcade',96)}</div><h1>New questions, every week</h1>
  <p>The app now finds new question packs whenever you have signal, never repeats what you got right, and raises the level topic by topic as you improve. Persian and poetry go much further than before.</p>
  <span class="grow"></span><button class="main" data-act="newsdone">Let’s play${GL.arrow}</button>`)}
