/* Commute Quest and Claude: the daily AI quest (today and tomorrow kept on the phone), extra packs, Ask Claude and
   Headline → card. Two ways of reaching Claude remain (FR-1.07): the relay, used when the host has set it up and the
   passcode is entered, and otherwise the free copy-and-paste helper. No API key is ever in the app (NFR-18).
   A request to Claude holds topics, levels and recent question titles only: never a name, a PIN or progress (NFR-17). */
'use strict';
const CFG=window.CQ_CONFIG||{};
const relayOn=()=>!!(CFG.relayUrl&&/^https:\/\//.test(CFG.relayUrl));
const relayReady=()=>relayOn()&&!!D.relayPass;
const LINKMAX=5500;
function claudeLink(prompt){return prompt.length<=LINKMAX?'https://claude.ai/new?q='+encodeURIComponent(prompt):'https://claude.ai/new'}
/* NFR-02: a request gives up after 20 seconds. Background requests (bg) are not tied to the screen that is open. */
async function relayAsk(prompt,max=900,ms=20000,bg){const ctl=new AbortController();if(G&&!bg)G.ctl=ctl;const timer=setTimeout(()=>ctl.abort(),ms);
  try{const r=await fetch(CFG.relayUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({passcode:D.relayPass||'',prompt,max_tokens:max}),signal:ctl.signal});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return String(j.text||'')}
  finally{clearTimeout(timer)}}
function parseJSON(t){t=String(t||'');const s=t.indexOf('['),o=t.indexOf('{');const st=(s>=0&&(o<0||s<o))?s:o;if(st<0)throw new Error('no json');const end=Math.max(t.lastIndexOf(']'),t.lastIndexOf('}'));return JSON.parse(t.slice(st,end+1))}
function relayErr(e){const m=String(e&&e.message||'');return /passcode/i.test(m)?'The Claude passcode is missing or wrong. Add it in Me.':/limit|429/i.test(m)?'This month’s Claude allowance is used up, or Claude is busy. Try later.':'Could not reach Claude. Check your signal and try again.'}
/* Shows the copy-and-paste steps, or asks the relay directly when it is ready. onText receives Claude's reply. */
function askClaude(prompt,intro,onText,o={}){
  if(relayReady()&&!o.paste){body(`<div class="result">${ico('quiz',96)}<p class="muted">Asking Claude…</p></div>`);
    relayAsk(prompt,o.max||900).then(t=>{if(G)onText(t)}).catch(e=>{if(!G||(e&&e.name==='AbortError'&&!online()))return;body(`<p>${esc(relayErr(e))}</p>`,`<button class="main" data-act="close">Close</button>`)});return}
  G.cp={prompt,onText};const long=prompt.length>LINKMAX;
  body(`<p class="muted">${esc(intro)}</p>
   <div class="panel"><h2>1 · Ask Claude</h2><p class="small muted">${long?'Copy the request, open Claude and paste it there.':'Opens Claude with the request filled in. If it opens empty, tap Copy and paste it there.'}</p>
    <div class="pair">${long?`<button class="btn primary" data-act="cpcopy">Copy the request</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a>`
      :`<a class="btn primary" href="${esc(claudeLink(prompt))}" target="_blank" rel="noopener">Open Claude</a><button class="btn" data-act="cpcopy">Copy the request</button>`}</div></div>
   <div class="panel"><h2>2 · Paste the answer</h2><p class="small muted">In Claude, copy the whole reply, then paste it here.</p>
    <label class="sr" for="cpin">Claude’s answer</label><textarea id="cpin" placeholder="Paste Claude’s reply here"></textarea><p class="small warn" id="cpmsg" role="status"></p></div>`,
   `<button class="main" data-act="cpgo">Use this answer</button>`)}

/* ---- Ask Claude about any answer (FR-1.18). Needs signal, and says so when there is none (FR-2.18). ---- */
const askPrompt=q=>`In under 110 words, tell a curious adult more about this, with one vivid detail they could repeat in conversation. Plain text, no headings. Stick to well-established facts.\n\n${q}`;
function askMore(q){if(!online())return `<button class="btn dash wider" disabled>Ask Claude · needs signal</button>`;
  return relayReady()?`<button class="btn wider" data-act="ask" data-q="${esc(q)}">Ask Claude</button>`:`<a class="btn wider" href="${esc(claudeLink(askPrompt(q)))}" target="_blank" rel="noopener">Ask Claude</a>`}
const askBtn=it=>askMore((it.qfa?it.qfa+' — ':'')+it.q+' Answer: '+it.a);
async function tellMore(q){if(!relayReady()||!G)return;const box=document.createElement('div');box.className='explain';box.innerHTML='<p class="label">Claude</p><p class="stream muted">Thinking…</p>';$('#gb').appendChild(box);if(box.scrollIntoView)box.scrollIntoView({block:'nearest'});
  try{const t=await relayAsk(askPrompt(q),400);const el=box.querySelector('.stream');el.classList.remove('muted');el.textContent=t}
  catch(e){box.querySelector('.stream').textContent=relayErr(e)}}

/* ================= daily AI quest (US-1.1, US-1.2) ================= */
const QSIZE=12,PACKSIZE=6,MINVALID=6,KEEPDAYS=14,NOREPEAT=60;   /* Q2, Q5 and the 60-day rule of US-1.1 */
const TOPICDESC={people:'notable people: public figures, entrepreneurs, artists, scientists and Nobel laureates (stable facts only)',sport:'sport: football, tennis, Formula 1, the Olympics, records and history',tech:'technology and AI: companies, products, history and concepts',arch:'software and solution architecture for a senior tech lead: distributed systems, cloud, data, security, reliability and AI systems',music:'music: Persian classical and pop, Western classical, jazz, rock, film scores and theory',fa:'advanced Persian (Farsi) vocabulary, idioms and news language',poet:'Persian poetry and poets, classical to modern (facts only)',know:'general knowledge and surprising facts that make good conversation: history, science, geography and language'};
const normQ=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const questFor=d=>QUESTS.find(q=>q.kind==='daily'&&q.date===d)||null;
function questTopics(d,n){const ts=ALLTOPICS.filter(t=>S.topics.includes(t));const off=((diff('2026-01-05',d)%ts.length)+ts.length)%ts.length;return Array.from({length:n},(_,i)=>ts[(i+off)%ts.length])}
/* Questions met or downloaded in the last 60 days: sent to Claude as titles to avoid, and checked again on the phone. */
function recent(){const cut=addDays(today(),-NOREPEAT),seen=new Set(),list=[];
  const add=q=>{const n=normQ(q);if(n&&!seen.has(n)){seen.add(n);list.push(String(q).slice(0,70))}};
  for(const r of LIB.values())if((r.last||r.first||'')>=cut||r.old)add((r.qfa?r.qfa+' ':'')+r.q);
  for(const q of AIQ.values())if(q.date>=cut)add(q.q);
  for(const it of ITEMS)if(S.seen[it.id])add(it.q);
  return{seen,list:list.slice(-100)}}
function questPrompt(spec,avoid){const ts=[...new Set(spec.flatMap(s=>s.topics))];
  const lines=ts.map(t=>`- ${t}: ${TOPICDESC[t]||t}. Difficulty ${Math.min(10,lvl(S.xp[(TOP[t]||TOP.know).sk]||0,60).n+2)} of 10.`).join('\n');
  const total=spec.reduce((a,s)=>a+s.topics.length,0);
  return `Write ${total} multiple-choice quiz questions for a curious adult.

Topics:
${lines}

${spec.map(s=>`"${s.key}" (${s.label}): ${s.topics.length} questions, one per topic in this order: ${s.topics.join(', ')}.`).join('\n')}

Rules:
- Use only well-established, verifiable facts. If a fact depends on a date, give the year.
- Each question has exactly one correct answer and three wrong options that are plausible but clearly wrong. Keep every option under 8 words.
- "tip": one line that helps the reader reason towards the answer. It must not contain the answer.
- "x": one or two sentences on why the answer is right.
- "more": 120 to 180 words of background a curious adult would enjoy. Plain text, no lists.
- For Persian vocabulary, put the Persian word in the question with English options, or the other way round.
- Poetry: classical, public-domain poets only. Never quote modern or copyrighted text.
- Do not repeat or closely paraphrase any of these recent questions: ${avoid.length?avoid.join(' | '):'none'}

Reply with ONLY this JSON and no other text: {${spec.map(s=>`"${s.key}": [...]`).join(', ')}}
Each question is an object: {"t": topic key, "q": question, "a": correct answer, "o": [three wrong options], "tip": "...", "x": "...", "more": "..."}`}
/* FR-1.04: the app checks Claude's reply and drops any question that is incomplete, has no single correct answer,
   has a tip that gives the answer away, or repeats a recent question. */
function checkQuestions(arr,allowed,seen){const out=[];if(!Array.isArray(arr))return out;const s=v=>typeof v==='string'?v.trim():typeof v==='number'?String(v):'';
  for(const r of arr){if(!r||typeof r!=='object')continue;const q=s(r.q),a=s(r.a),tip=s(r.tip),x=s(r.x),more=s(r.more);let t=s(r.t);
    if(!q||!a||!tip||!x||!more||!Array.isArray(r.o))continue;
    if(!allowed.includes(t)){if(allowed.length===1)t=allowed[0];else continue}
    const na=normQ(a),o=[];for(const w of r.o){const v=s(w),nv=normQ(v);if(!v||!nv||nv===na||o.some(y=>normQ(y)===nv))continue;o.push(v)}
    if(o.length<3||!na)continue;
    if(na.length>=3&&normQ(tip).includes(na))continue;
    if(q.length>400||a.length>120)continue;
    const nq=normQ(q);if(!nq||seen.has(nq))continue;seen.add(nq);
    out.push({t,q,a,o:o.slice(0,3),tip:tip.slice(0,300),x:x.slice(0,500),more:more.slice(0,2000)})}
  return out}
/* The questions and the quest record are written in one step, so a part-downloaded quest is never kept (NFR-04). */
async function storeQuest(d,items,via,kind,topic){const pid=S.id,now=Date.now();
  const qs=items.map(it=>{const id=it.id||('ai'+hash(normQ(it.q)).toString(36));return Object.assign({k:pid+'|'+id,pid,id,src:'ai',kind,date:d,added:now},it)});
  const k=kind==='daily'?pid+'|'+d+'|daily':pid+'|x'+now.toString(36);const quest={k,pid,date:d,kind,topic:topic||'',ids:qs.map(q=>q.id),got:now,via};
  await Store.batch(qs.map(q=>['q','put',q]).concat([['quest','put',quest]]));
  if(S&&S.id===pid){qs.forEach(q=>AIQ.set(q.id,q));QUESTS=QUESTS.filter(x=>x.k!==k).concat([quest])}
  return quest}
/* FR-1.05: each time the app opens or returns to the front with a connection, it fetches any missing quest for today
   and tomorrow. With the relay ready this needs no action. It never delays a ride: rides start from what is on the phone. */
let QBUSY=false;
async function ensureQuests(){if(!S||QBUSY||!storeReady)return false;QBUSY=true;const pid=S.id;let got=false;
  /* FR-3.07: packs first, with no signal needed. The relay is asked only when packs cannot fill a quest. */
  try{for(const d of [today(),addDays(today(),1)]){if(!S||S.id!==pid)break;if(questFor(d))continue;
      if(await feedQuest(d)){got=true;continue}
      if(online()&&relayReady()&&S&&S.id===pid&&await fetchQuest(d))got=true}}catch(e){}
  finally{QBUSY=false;if(got&&S&&S.id===pid&&view==='ride'&&!G)render()}
  return got}
async function relayQuestions(topics,label,seen,avoid){const chunks=[];for(let i=0;i<topics.length;i+=3)chunks.push(topics.slice(i,i+3));
  const res=await Promise.all(chunks.map(c=>relayAsk(questPrompt([{key:'questions',label,topics:c}],avoid),1900,20000,true).then(t=>{const j=parseJSON(t);return Array.isArray(j)?j:(j.questions||[])}).catch(()=>[])));
  return checkQuestions(res.flat(),[...new Set(topics)],seen)}
async function fetchQuest(d){const topics=questTopics(d,QSIZE),pid=S.id;
  for(let attempt=0;attempt<2;attempt++){const r=recent();const got=await relayQuestions(topics,dlabel(d),r.seen,r.list);   /* too few valid questions: asked once more */
    if(!S||S.id!==pid)return false;if(got.length>=MINVALID){await storeQuest(d,got.slice(0,QSIZE),'relay','daily');return true}}
  return false}
/* FR-1.06: in copy-and-paste mode one request and one paste deliver both today's and tomorrow's quests. */
function questSheet(){const days=[today(),addDays(today(),1)].filter(d=>!questFor(d));if(!days.length){toast('Both quests are already on this phone');return}
  openSheet('Daily AI quest');G.plain=true;head();
  if(!online())return body(`<div class="result">${ico('quiz',96)}<h2>This needs signal</h2><p class="muted">Open the app once with a connection and the quests for today and tomorrow are stored on your phone. Rides work without them, using built-in questions.</p></div>`,`<button class="main" data-act="close">Close</button>`);
  if(relayReady()){body(`<div class="result">${ico('quiz',96)}<p class="muted">Fetching your quests…</p></div>`);
    return ensureQuests().then(()=>{if(!G)return;const left=[today(),addDays(today(),1)].filter(d=>!questFor(d));
      body(`<div class="result">${ico('quiz',96)}<h2>${left.length?'Not all of it arrived':'Quests stored on your phone'}</h2><p class="muted">${left.length?'The app will try again the next time it opens with signal.':'Today and tomorrow are ready to play with no signal.'}</p></div>`,`<button class="main" data-act="close">Done</button>`)})}
  const spec=days.map(d=>({key:d===today()?'today':'tomorrow',date:d,label:dlabel(d),topics:questTopics(d,QSIZE)}));
  askClaude(questPrompt(spec,recent().list),days.length===2?'One request and one paste put today’s and tomorrow’s quests on your phone. Claude needs a minute or two to write them.':'One request and one paste put the missing quest on your phone.',
    text=>takeQuestReply(text,spec),{paste:true})}
async function takeQuestReply(text,spec){let j;try{j=parseJSON(text)}catch(e){j=null}const msg=m=>{const el=$('#cpmsg');if(el)el.textContent=m};
  if(!j)return msg('That does not look like the full answer. Copy all of Claude’s reply and paste again.');
  const seen=recent().seen,stored=[];
  for(let i=0;i<spec.length;i++){const sp=spec[i];const arr=Array.isArray(j)?j.slice(i*QSIZE,(i+1)*QSIZE):j[sp.key];const ok=checkQuestions(arr,S.topics,seen);
    if(ok.length>=MINVALID){try{await storeQuest(sp.date,ok.slice(0,QSIZE),'paste','daily');stored.push(sp)}catch(e){storeTrouble()}}}
  if(!stored.length)return msg('That reply had too few complete questions. Ask Claude once more and paste the whole reply.');
  if(!G)return;G.cp=null;
  body(`<div class="result">${ico('quiz',96)}<h2>Stored on your phone</h2>${spec.map(sp=>`<p class="muted">${sp.key==='today'?'Today':'Tomorrow'}: ${stored.includes(sp)?'ready':'not yet'}</p>`).join('')}<p class="small muted">You can now play these with no signal.</p></div>`,`<button class="main" data-act="close">Done</button>`)}

/* ---- extra pack on demand (US-1.3, FR-1.11): six new questions on one topic, stored like a daily quest ---- */
const packs=()=>QUESTS.filter(q=>q.kind==='extra').map(q=>({q,left:q.ids.filter(id=>AIQ.has(id)&&!answered(id)&&!S.flag[id]).length,n:q.ids.filter(id=>AIQ.has(id)).length})).filter(p=>p.n>0);
function packSheet(topic){openSheet('Extra pack · '+(TOP[topic]||TOP.know).n);G.plain=true;head();const spec=[{key:'pack',label:'an extra pack',topics:Array(PACKSIZE).fill(topic)}];
  const saved=q=>{if(!G)return;body(`<div class="result">${ico(TICON[topic]||'quiz',96)}<h2>Pack stored on your phone</h2><p class="muted">${q.ids.length} new questions on ${esc((TOP[topic]||TOP.know).n)}. Play them now, or later with no signal from the Arcade.</p></div>`,
    `<button class="main" data-act="playpack" data-k="${esc(q.k)}">Play now${GL.arrow}</button><button class="btn ghost wide" data-act="close">Keep for later</button>`)};
  const fail=()=>{const el=$('#cpmsg');if(el)el.textContent='That reply had too few complete questions. Ask Claude once more and paste the whole reply.';else body(`<p>Claude’s answer did not come through properly. Try again.</p>`,`<button class="main" data-act="close">Close</button>`)};
  if(!online())return body(`<div class="result">${ico('quiz',96)}<h2>This needs signal</h2><p class="muted">Extra packs are written by Claude, so they need a connection. Packs you already have are in the Arcade.</p></div>`,`<button class="main" data-act="close">Close</button>`);
  if(relayReady()){body(`<div class="result">${ico('quiz',96)}<p class="muted">Asking Claude for a new pack…</p></div>`);const r=recent();
    return relayQuestions(spec[0].topics,'an extra pack',r.seen,r.list).then(ok=>ok.length>=3?storeQuest(today(),ok,'relay','extra',topic).then(saved):fail()).catch(fail)}
  askClaude(questPrompt(spec,recent().list),'Six new questions written by Claude. They are stored on your phone, so you can play them later with no signal.',async text=>{
    let j;try{j=parseJSON(text)}catch(e){j=null}const ok=j?checkQuestions(Array.isArray(j)?j:j.pack,[topic],recent().seen):[];
    if(ok.length<3)return fail();try{saved(await storeQuest(today(),ok,'paste','extra',topic))}catch(e){storeTrouble()}},{paste:true})}
function playPack(k){const q=QUESTS.find(x=>x.k===k);if(!q)return;let items=q.ids.map(id=>AIQ.get(id)).filter(Boolean);const fresh=items.filter(x=>!answered(x.id));
  runQuiz('Extra pack',fresh.length?fresh:items)}
/* FR-1.13: answered questions are never removed. AI questions never answered are removed after 14 days. */
async function purgeOld(){const cut=Date.now()-KEEPDAYS*864e5,ops=[];
  for(const q of [...AIQ.values()])if(q.added<cut&&!answered(q.id)){ops.push(['q','del',q.k]);AIQ.delete(q.id)}
  for(const qu of QUESTS.slice())if(qu.got<cut&&!qu.ids.some(id=>AIQ.has(id))){ops.push(['quest','del',qu.k]);QUESTS=QUESTS.filter(x=>x!==qu)}
  if(ops.length)await Store.batch(ops).catch(()=>{});return ops.length}

/* ---- Headline → card ---- */
function runHeadline(){openSheet('Headline → card');G.plain=true;head();
  body(`<p class="muted">Paste or type a headline from your news app, in English or Persian. Claude turns it into a memory card, a quiz question and a talking point.</p>
  <label class="field" for="hl">Headline or short note<textarea id="hl" placeholder="For example: Central bank holds interest rates at 4%"></textarea></label>
  <details class="panel"><summary style="font-weight:700;min-height:48px;display:flex;align-items:center">No Claude? Save it as a simple card</summary><label class="field" for="hlb">What do you want to remember about it?<input type="text" id="hlb" autocomplete="off"></label><button class="btn" data-act="hlplain">Save card</button></details>`,
  online()?`<button class="main" data-act="hlgo">Next${GL.arrow}</button>`:`<button class="main" disabled>Claude needs signal</button>`)}
function headlineGo(){const v=($('#hl').value||'').trim();if(!v)return;
  const prompt=`I read this news headline or note:\n"""${v.slice(0,1200)}"""\nHelp me remember it and talk about it. Use only what the text says plus widely known background; don't invent details or numbers. Stay neutral.
Reply with ONLY this JSON, no other text: {"title": short title, "summary": two plain sentences, "q": one quiz question about the key fact, "a": correct answer (under 8 words), "o": [three plausible wrong answers], "talk": one open question to start a conversation about it, "fa": [a useful Persian word from this topic, its English meaning]}`;
  askClaude(prompt,'Two quick steps with Claude, then your card is ready.',text=>{let j;try{j=parseJSON(text)}catch(e){j=null}
    if(!j||!j.q||!j.a||!Array.isArray(j.o)){const m=$('#cpmsg');if(m)m.textContent='That does not look like the full answer. Copy all of Claude’s reply and paste again.';return}
    const id='hl'+hash(v);const it={id,t:'week',q:String(j.q),a:String(j.a),o:j.o.slice(0,3).map(String),x:String(j.summary||''),tip:'',more:''};
    S.deck[id]={f:it.q,ffa:'',b:it.a,bfa:false,x:it.x,t:'week',box:1,due:addDays(today(),1)};
    if(Array.isArray(j.fa)&&j.fa[0]){const wid='hf'+hash(String(j.fa[0]));S.deck[wid]=S.deck[wid]||{f:'',ffa:String(j.fa[0]),b:String(j.fa[1]||''),x:'From: '+String(j.title||''),t:'fa',box:1,due:addDays(today(),1)}}
    S.heads.unshift({d:today(),title:String(j.title||v.slice(0,60)),summary:String(j.summary||''),talk:String(j.talk||'')});S.heads=S.heads.slice(0,30);S.stats.heads++;addXP('people',15);addXP('social',5);emit('head');save();
    G.hl=it;G.cp=null;body(`<div class="fact"><h2>${esc(j.title||'')}</h2><p>${mixed(j.summary||'')}</p>${j.talk?`<p class="hook">${esc(j.talk)}</p>`:''}${Array.isArray(j.fa)&&j.fa[0]?`<p><span class="fa" lang="fa" dir="rtl" style="font-size:1.15rem">${esc(j.fa[0])}</span> · ${esc(j.fa[1]||'')}</p>`:''}</div>
     <p class="small muted">Added to your deck, due tomorrow, and to your talking points.</p>`,`<button class="main" data-act="hlquiz">Quiz me now${GL.arrow}</button><button class="btn ghost wide" data-act="hlnew">Another headline</button>`)})}
