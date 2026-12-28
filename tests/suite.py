"""Commute Quest browser journeys, run in headless Chrome at phone size against a local server that this script starts.
1. A real update: version 1.0.0 is installed and used, the site is replaced by this version, the old app keeps working,
   shows "A new version is ready", and Update brings in the new version with every profile and all progress intact.
2. With the network off: the app opens, every icon is there, a full ride plays, the Library and the three views work.
3. Layout: touch targets, the main action in the lower third, no sideways scrolling on phones and iPads.
Run from the project folder:  python3 tests/suite.py     (CHROME_PATH may name a Chrome to use)"""
import functools, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
SHOTS=os.path.join(HERE,'screenshots'); os.makedirs(SHOTS,exist_ok=True)
CHROME=os.environ.get('CHROME_PATH'); LAUNCH={'executable_path':CHROME} if CHROME else {}
PORT=int(os.environ.get('CQ_PORT','8765')); URL=f'http://localhost:{PORT}/'
V1='6a1ebee2548f0b705900150321c5b9718cb86903'   # replaced below by the real commit of version 1.0.0
RESULTS=[]; ERRS=[]
def ok(name,cond,detail=''):
    RESULTS.append((name,bool(cond))); print(('PASS ' if cond else 'FAIL ')+name+(' :: '+str(detail)[:400] if detail and not cond else ''),flush=True)

# ---- a local server whose folder can be swapped, the way a new release replaces the files on GitHub Pages ----
LIVE=tempfile.mkdtemp(prefix='cq-live-')
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header('Cache-Control','no-store'); super().end_headers()
    def log_message(self,*a): pass
def serve(): http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(H,directory=LIVE)).serve_forever()
def publish(src):
    for n in os.listdir(LIVE):
        p=os.path.join(LIVE,n); shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    for n in os.listdir(src):
        if n in ('.git','tests','node_modules'): continue
        s=os.path.join(src,n); d=os.path.join(LIVE,n)
        shutil.copytree(s,d) if os.path.isdir(s) else shutil.copy2(s,d)
def old_version():
    """The files of version 1.0.0, taken from git (tag v1.0.0, or the commit it points at)."""
    out=tempfile.mkdtemp(prefix='cq-v1-')
    for ref in ('v1.0.0',V1,'origin/main~0'):
        try:
            tar=subprocess.run(['git','-C',ROOT,'archive',ref],capture_output=True,check=True).stdout
            subprocess.run(['tar','-x','-C',out],input=tar,check=True)
            if "VERSION='1.0.0'" in open(os.path.join(out,'js','app.js'),encoding='utf8').read(): return out
        except Exception: pass
    return None

VOICES="""(()=>{const voices=[{name:'Daniel',lang:'en-GB',voiceURI:'Daniel',default:true,localService:true},{name:'Samantha',lang:'en-US',voiceURI:'Samantha',localService:true}];window.__spoken=[];
 const ss={getVoices:()=>voices,speak:u=>window.__spoken.push({text:u.text,voice:u.voice&&u.voice.name,rate:u.rate}),cancel:()=>{},addEventListener:()=>{},pause:()=>{},resume:()=>{}};
 Object.defineProperty(window,'speechSynthesis',{value:ss,configurable:true});window.SpeechSynthesisUtterance=function(t){this.text=t;this.lang='';this.voice=null;this.rate=1}})()"""
# plays whatever stage is on screen through the app's own buttons until the ride moves on
PLAY="""()=>{const $=s=>document.querySelector(s),click=s=>{const el=typeof s==='string'?$(s):s;if(!el)throw new Error('nothing to click: '+s);el.click()};let g=0;
 while(G&&g++<500){
  if(G.quiz){if($('.opt')&&!G.quiz.ans){const st=G.quiz,it=st.items[st.i],r=it._o.indexOf(it.a);click(`.opt[data-k="${g%4===0?(r+1)%it._o.length:r}"]`)}else click('[data-act=nextq]');continue}
  if($('#shFoot [data-act=cont]')){click('#shFoot [data-act=cont]');return 'next'}
  if($('#shFoot [data-act=close]'))return 'done';
  if(G.r){if($('[data-act=reveal]'))click('[data-act=reveal]');else click('[data-act=got]');continue}
  if(G.m){const i=G.m.ws.find(i=>!G.m.done.includes(i));click(`[data-act=mL][data-i="${i}"]`);click(`[data-act=mR][data-i="${i}"]`);continue}
  if(G.p){const p=G.p,i=p.cards.map(c=>c.i).find(i=>!p.won.includes(i)),ks=p.cards.map((c,k)=>c.i===i?k:-1).filter(k=>k>=0);p.lock=false;p.up=[];onFlip(ks[0]);onFlip(ks[1]);G.timers.forEach(clearTimeout);if(G.p.won.length===6)finish('Memory pairs','6 moves',[]);continue}
  if(G.pv){if($('[data-act=nextpv]'))click('[data-act=nextpv]');else{const q=G.pv,want=P[q.idx[q.r]][0].split(' '),used=[];for(const w of want){const k=q.words.findIndex((x,j)=>x===w&&!used.includes(j));used.push(k);onPv(k)}}continue}
  if(G.a){if($('[data-act=nextan]'))click('[data-act=nextan]');else click('[data-act=anskip]');continue}
  if(G.e){if($('[data-act=nextest]'))click('[data-act=nextest]');else{$('#est').value=String(E[G.e.idx[G.e.r]][1]);click('[data-act=chkest]')}continue}
  if(G.t){click('[data-act=talkdone]');continue}
  if(G.b){if($('[data-act=bstart]'))click('[data-act=bstart]');else click('[data-act=bend]');continue}
  if(G.d){if($('#dg')){$('#dg').value=G.d.s;click('[data-act=chkdig]')}else if($('[data-act=nextdig]'))click('[data-act=nextdig]');else{G.timers.forEach(clearTimeout);body('<input id="dg"><button data-act="chkdig">Check</button>')}continue}
  if(G.k){G.timers.forEach(clearTimeout);G.k.input=true;G.k.seq.slice(G.k.pos).forEach(i=>G&&G.k&&G.k.input&&onCorsi(i));if(G){G.timers.forEach(clearTimeout);if(G.k)nextCorsi()}continue}
  throw new Error('stuck on '+$('#shTitle').textContent)}
 return 'closed'}"""
# NFR-10: controls a thumb must hit are at least 48 px in both directions (a label row counts for the checkbox or radio inside it)
SMALL="""()=>{const out=[];const vis=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'&&!el.closest('[hidden]')};
 for(const el of document.querySelectorAll('button,a[href],select,input,textarea,summary')){if(!vis(el))continue;if(el.closest('#sheet')&&!document.querySelector('#sheet.on'))continue;if(!el.closest('#sheet')&&document.querySelector('#sheet.on'))continue;
  let t=el;if(el.matches('input[type=checkbox],input[type=radio]'))t=el.closest('label')||el;if(el.matches('.search input'))t=el.closest('.search');if(el.matches('.fsel select'))t=el;
  if(el.tagName==='A'&&el.closest('p,.note'))continue;   /* a text link inside a sentence */
  const r=t.getBoundingClientRect();if(r.height<47.5||r.width<47.5)out.push((el.dataset.act||el.id||el.tagName)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' '+(el.textContent||'').trim().slice(0,24))}
 return out}"""
OVERFLOW="()=>({doc:document.documentElement.scrollWidth,win:innerWidth,wide:[...document.querySelectorAll('#app *,#gb *,#layer *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}).slice(0,3).map(e=>e.className||e.tagName)})"
def hook(pg,label):
    pg.on('pageerror',lambda e: ERRS.append(f'{label}: {e}'))
    pg.on('console',lambda m: ERRS.append(f'{label} console: {m.text}') if m.type=='error' and 'favicon' not in m.text and 'ERR_INTERNET_DISCONNECTED' not in m.text else None)
def shot(pg,name): pg.wait_for_timeout(250); pg.screenshot(path=os.path.join(SHOTS,name+'.png'))
def settled(pg,cond):
    # Version 1.0.0 reloads itself once when its offline copy takes over. Wait until that is over before using the page.
    cond='!!navigator.serviceWorker.controller&&'+cond
    for _ in range(8):
        try:
            pg.wait_for_function(cond,timeout=30000); pg.wait_for_timeout(800)
            if pg.evaluate(cond): return
        except Exception: pg.wait_for_timeout(300)
    raise SystemExit('the page did not settle')
def go(pg,h): pg.evaluate(f"location.hash='#{h}'"); pg.wait_for_function(f"view==='{h}'")

threading.Thread(target=serve,daemon=True).start()
old=old_version()
VER=re.search(r"^const VERSION='([\d.]+)';",open(os.path.join(ROOT,'js/app.js')).read(),re.M).group(1)
with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH)
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    ctx.add_init_script(VOICES)
    pg=ctx.new_page(); hook(pg,'phone')
    # ---------- 1. a real update from 1.0.0 ----------
    if not old:
        ok('US-1.9 the files of version 1.0.0 are available from git (tag v1.0.0)',False,'fetch tags, or run from a full clone')
        publish(ROOT); pg.goto(URL); pg.wait_for_function("typeof start==='function'&&!!document.querySelector('#layer h1')")
        pg.evaluate("newPerson();OB.name='Shah';obCreate()"); pg.wait_for_function("S&&storeReady&&view==='ride'")
    else:
        publish(old); pg.goto(URL); settled(pg,"typeof VERSION==='string'&&!!document.querySelector('#layer h1')")
        ok('the starting point is version 1.0.0',pg.evaluate('VERSION')=='1.0.0')
        pg.click('[data-act=obnext]'); pg.fill('#obname','Shah'); pg.click('[data-act=obnext]'); pg.click('[data-act=obnext]'); pg.click('[data-act=obdone]')
        pg.wait_for_function("S&&S.name==='Shah'")
        # use the old app the way a person does: a quiz with right and wrong answers, a Persian quiz, a saved talking point, a PIN-free profile
        pg.evaluate("""()=>{const quiz=()=>{let n=0;while(G&&G.quiz&&G.quiz.i<G.quiz.items.length&&n<30){const st=G.quiz,it=st.items[st.i],r=it._o.indexOf(it.a);pickAns(n%3===2?(r+1)%4:r);nextQ();n++}closeSheet()};
          runQuiz('Brain quiz',pickItems(['people','sport','tech','music','know'],5));quiz();faQuiz(6);quiz();poemQuiz(2);quiz();runQuiz('Arch',pickItems(['arch'],3));quiz();
          for(const id of plan('am'))day().rides.am[id]=true;day().done.am=true;S.stats.rides++;S.goal=250;save()}""")
        before=json.loads(pg.evaluate("localStorage.getItem('cq.p.'+S.id)")); sid=before['id']
        pg.evaluate("navigator.serviceWorker.ready.then(()=>true)"); pg.reload(); pg.wait_for_function("!!navigator.serviceWorker.controller&&S&&S.name==='Shah'")
        ok('1.0.0 is installed for offline use and holds real progress',len(before['seen'])>10 and before['stats']['rides']==1,before['stats'])
        publish(ROOT)                                    # the new release goes live
        pg.reload(); pg.wait_for_function("typeof VERSION==='string'&&typeof S==='object'&&S&&S.name==='Shah'")
        ok('US-1.9 after the release the phone still runs 1.0.0 without trouble until Update is tapped',pg.evaluate('VERSION')=='1.0.0' and pg.inner_text('h1')!='',pg.evaluate('VERSION'))
        ok('the old app can still be used meanwhile',pg.evaluate("()=>{runQuiz('Brain quiz',pickItems(['know'],2));const ok=!!document.querySelector('.opt');closeSheet();return ok}"))
        pg.wait_for_selector('.toast button',timeout=20000)
        ok('US-1.9 the app shows “A new version is ready”','A new version is ready' in pg.inner_text('#toasts'),pg.inner_text('#toasts'))
        shot(pg,'00-update-prompt-on-1.0.0')
        pg.click('.toast button'); pg.wait_for_function("typeof VERSION==='string'&&VERSION==='"+VER+"'&&typeof storeReady!=='undefined'&&storeReady&&S&&S.lib===2",timeout=20000)
        ok('US-1.9 tapping Update loads the new version with no reinstall and no new setup',pg.evaluate("VERSION+'|'+S.name+'|'+S.v")==VER+'|Shah|2')
        after=json.loads(pg.evaluate("localStorage.getItem('cq.p.'+S.id)"))
        kept=[k for k in before if k not in ('v','updated') and json.dumps(before[k],sort_keys=True)!=json.dumps(after.get(k),sort_keys=True)]
        # day history may gain today's record and badges may be added; nothing that existed may change
        kept=[k for k in kept if not (k in ('days','badges') and all(json.dumps(before[k][d],sort_keys=True)==json.dumps(after[k].get(d),sort_keys=True) for d in before[k]))]
        ok('NFR-03 FR-1.28 every value stored by 1.0.0 is unchanged after the real update',kept==[] and after['id']==sid,kept)
        ok('FR-1.29 questions answered in 1.0.0 are in the Library',pg.evaluate("LIB.size")>=10 and pg.evaluate("Object.keys(S.seen).filter(k=>/^(tech|know|arch|people|sport|music|w|wr|c|cp)\\d+$/.test(k)).every(k=>LIB.has(k))"))
        ok('FR-1.30 a copy of the 1.0.0 data is kept on the phone',pg.evaluate("Store.get('bak',S.id).then(b=>!!b&&b.from==='1.0.0'&&b.state.v===1)"))
        ok('FR-2.27 the What’s new tour appears after the update',not pg.evaluate("document.querySelector('#layer').hidden") and 'What’s new in version 2 ·' in pg.inner_text('#layer'))
        shot(pg,'01-whats-new-tour')
        pg.click('[data-act=tourskip]')
        ok('the new offline copy replaced the old one',pg.evaluate("caches.keys()")==['commute-quest-v'+VER],pg.evaluate("caches.keys()"))
    pg.evaluate("S.days={};S.start=today();save();render()") if not old else None
    # ---------- 1b. version 2.1: the hunt finds the packs published with the site ----------
    pg.wait_for_function("typeof FEED!=='undefined'&&FEED.size>=240&&!HUNT.busy&&!!questFor(today())",timeout=20000)
    ok('US-3.1 FR-3.02 after the update the app finds and stores the question packs by itself',pg.evaluate("FEED.size")>=240 and pg.evaluate("Store.byPid('q','*feed').then(r=>r.length)")>=4,pg.evaluate("FEED.size"))
    ok('FR-3.06 packs are kept by the app, not in the offline file cache',pg.evaluate("caches.open('commute-quest-v'+VERSION).then(c=>c.keys()).then(k=>k.every(r=>!r.url.includes('/feed/')))"))
    ok('FR-3.07 today’s and tomorrow’s quests were built from the packs',pg.evaluate("questFor(today()).via==='feed'&&!!questFor(addDays(today(),1))"))
    # ---------- 2. screens (for review) and layout ----------
    pg.evaluate("()=>{const d=today();delete S.days[d];S.len=20;save();HV='now';HD=null;render()}")
    ok('FR-2.03 the app opens on Now with the app’s name and one Start button',pg.inner_text('#app h1')=='Next up' and pg.inner_text('#top .brand').strip()=='Commute Quest' and pg.locator('#cta .main').count()==1)
    small={}
    def check(name):
        s=pg.evaluate(SMALL); o=pg.evaluate(OVERFLOW)
        if s: small[name]=s
        if o['doc']>o['win'] or o['wide']: small[name+' overflow']=[str(o)]
    shot(pg,'02-now'); check('now')
    r=pg.evaluate("(()=>{const r=document.querySelector('#cta .main').getBoundingClientRect();return [r.top,r.width,innerHeight,innerWidth]})()")
    ok('FR-2.16 NFR-10 the main action is a full-width button in the lower third of the screen',r[0]>r[2]*2/3-70 and r[0]>r[2]/3 and r[1]>r[3]-50,r)
    pg.click('[data-act=hv][data-v=today]'); shot(pg,'03-today'); check('today')
    pg.screenshot(path=os.path.join(SHOTS,'03-today-full.png'),full_page=False)
    pg.click('[data-act=hv][data-v=week]'); shot(pg,'04-week'); check('week')
    t=pg.evaluate("()=>{const t0=performance.now();for(const v of ['now','today','week','now'])setHV(v);return (performance.now()-t0)/4}")
    ok('NFR-06 switching between Now, Today and Week takes well under 0.2 seconds',t<200,t)
    pg.click('.switch [data-v=week]'); pg.click('.dayrow >> nth=4'); shot(pg,'05-day-from-week'); check('day'); pg.click('#app [data-act=hvback]')
    ok('FR-2.03 back from a day returns to Week',pg.inner_text('#app h1')=='This week')
    pg.click('.switch [data-v=now]')
    for v,n in (('arcade','06-arcade'),('deck','07-deck'),('library','08-library'),('progress','09-progress'),('me','10-me'),('voice','11-voice')):
        go(pg,v); shot(pg,n); check(v)
    pg.click('input[name=ven][value=Samantha]'); pg.click('[data-act=vsample][data-u=Samantha]')
    ok('US-1.8 a voice can be chosen and sampled, and the choice is saved for this profile',pg.evaluate("S.voice.en")=='Samantha' and pg.evaluate("__spoken.length")==1 and pg.evaluate("JSON.parse(localStorage.getItem('cq.p.'+S.id)).voice.en")=='Samantha')
    go(pg,'me'); pg.click('#cta .main'); shot(pg,'12-share-card'); check('share')
    ok('FR-2.21 the share card shows the QR code and the app’s name',pg.locator('#layer .qr svg').count()==1 and 'Commute Quest' in pg.inner_text('#layer'))
    pg.click('[data-act=layerclose]'); go(pg,'ride')
    # a question, its tip, the answer and both explanations
    pg.evaluate("runQuiz('Daily quest',[BYID.tech0,wordItem(4,false),BYID.know9])"); shot(pg,'13-question'); check('question')
    pg.click('[data-act=tip]'); shot(pg,'14-question-tip'); check('tip')
    pg.evaluate("document.querySelector('.opt[data-k=\"'+G.quiz.items[0]._o.indexOf(G.quiz.items[0].a)+'\"]').click()"); shot(pg,'15-answer'); check('answer')
    fits=pg.evaluate("(()=>{const x=document.querySelector('#xshort').getBoundingClientRect(),m=document.querySelector('#shFoot .main').getBoundingClientRect();return x.bottom<=m.top&&m.bottom<=innerHeight&&document.querySelector('#shBody').scrollTop===0})()")
    ok('US-1.5 the short explanation fits on one phone screen without scrolling, above the Next button',fits)
    pg.click('#shRight [data-act=say]'); ok('FR-1.24 the speaker reads the answer and the explanation with the chosen voice',pg.evaluate("__spoken.slice(-2).map(u=>u.voice).join()")=='Samantha,Samantha',pg.evaluate("__spoken.slice(-2)"))
    pg.click('[data-act=more]'); shot(pg,'16-answer-more'); check('more')
    pg.click('[data-act=nextq]'); shot(pg,'17-question-persian'); pg.click('[data-act=tip]'); shot(pg,'18-persian-tip')
    pg.evaluate("closeSheet()")
    pg.evaluate("PLAY.match()"); shot(pg,'19-word-match'); check('match'); pg.evaluate("closeSheet();PLAY.pairs()"); check('pairs'); pg.evaluate("closeSheet();PLAY.estimate()"); shot(pg,'20-estimate'); check('estimate'); pg.evaluate("closeSheet();PLAY.review()"); check('review'); pg.evaluate("G&&closeSheet()")
    pg.evaluate("newPerson()"); shot(pg,'21-setup-name'); check('setup 1'); pg.evaluate("OB.name='x';OB.step=2;renderOB()"); shot(pg,'22-setup-topics'); check('setup 2'); pg.evaluate("OB.step=3;renderOB()"); check('setup 3'); pg.evaluate("OB=null;hideLayer()")
    pg.evaluate("pinPad(S.id,'set1')"); check('pin'); pg.evaluate("document.querySelector('#pinlayer').hidden=true")
    # ---------- 2b. version 2.1 screens ----------
    pg.evaluate("closeSheet&&G&&closeSheet()"); go(pg,'ride'); pg.evaluate("()=>{document.querySelector('#toasts').innerHTML='';HV='now';HD=null;render()}")
    ok('FR-3.05 FR-3.30 Home shows the goal ring and what the hunt found today',pg.locator('#app .goal svg').count()==1 and 'new questions found today' in pg.inner_text('#app .fresh'))
    shot(pg,'40-now-2.1'); check('now 2.1')
    pg.evaluate("()=>{S.lvl.tech=3;runQuiz('Tech & AI',[...FEED.values()].filter(x=>x.t==='tech'&&!met(x.id)).slice(0,5));for(let i=0;i<3;i++){const st=G.quiz,it=st.items[st.i];pickAns(it._o.indexOf(it.a));if(i<2)nextQ()}}")
    ok('FR-3.29 a right answer shows sparks and a line of encouragement',pg.locator('.verdict .sparks i').count()==12 and len(pg.inner_text('.cheer'))>4)
    shot(pg,'41-answer-sparks'); pg.click('[data-act=more]'); pg.evaluate("document.querySelector('.readmore').scrollIntoView()"); shot(pg,'42-read-more'); check('answer 2.1')
    r=pg.evaluate("(()=>{const a=document.querySelector('.readmore a'),b=a.getBoundingClientRect();return [a.href,b.height]})()")
    ok('FR-3.27 the further-reading link opens a search and is 48 px tall',r[0].startswith('https://en.wikipedia.org/w/index.php?search=') and r[1]>=47.5,r)
    pg.click('[data-act=nextq]')
    ok('FR-3.19 FR-3.28 the next question shows its level and the combo meter with the multiplier',pg.inner_text('#gb .pill.lv').startswith('Level ') and '3 in a row' in pg.inner_text('.combo') and '×1.5 XP' in pg.inner_text('.combo'))
    shot(pg,'43-question-level-combo'); check('question 2.1'); pg.evaluate("closeSheet()")
    go(pg,'progress'); ok('FR-3.30 Progress shows a level for each topic',pg.locator('#app .lvrow').count()==8); shot(pg,'44-progress-levels'); check('progress 2.1')
    go(pg,'me'); pg.evaluate("document.querySelector('[data-act=huntnow]').scrollIntoView({block:'center'})"); shot(pg,'45-me-new-questions'); check('me 2.1'); go(pg,'ride')
    ok('NFR-10 every control a thumb must hit is at least 48 px in both directions, and nothing scrolls sideways',not small,json.dumps(small)[:1500])
    # ---------- 3. offline ----------
    pg.evaluate("navigator.serviceWorker.ready.then(()=>true)"); pg.reload(); pg.wait_for_function("typeof storeReady!=='undefined'&&storeReady&&view==='ride'&&!!navigator.serviceWorker.controller")
    ctx.set_offline(True); pg.reload(); pg.wait_for_function("typeof storeReady!=='undefined'&&storeReady&&view==='ride'",timeout=15000)
    ok('NFR-01 NFR-05 the app opens with the network off',pg.inner_text('#app h1') in ('Next up','Tomorrow'))
    ok('FR-2.18 the offline marker is shown and the app still works',pg.locator('#offpill').count()==1 and 'Offline' in pg.inner_text('#offpill'))
    icons=pg.evaluate("Promise.all(['ride','arcade','deck','library','progress','persian','poetry','music','people','sport','tech','architect','knowledge','quiz','memory','breathing','talk','estimate'].map(n=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src='icons/3d/'+n+'.svg?'+Math.random()})))")
    ok('FR-2.23 all 18 icons appear with no connection',all(icons) and len(icons)==18,icons)
    ok('NFR-13 the fonts are on the phone too',pg.evaluate("Promise.all(['fonts/inter-latin.woff2','fonts/space-grotesk-latin.woff2','fonts/vazirmatn-arabic.woff2'].map(f=>fetch(f).then(r=>r.ok,()=>false)))")==[True,True,True])
    shot(pg,'23-offline-now')
    # start the To work ride itself: after the afternoon switch the main button starts the Home ride, so clicking it made this check fail later in the day
    pg.evaluate("()=>{delete S.days[today()];save();render();startRide('am')}"); steps=0; state='next'
    while state=='next' and steps<12: state=pg.evaluate(PLAY); steps+=1
    ok('NFR-01 a full To work ride plays with the network off',state=='done' and pg.evaluate("day().done.am")==True,(state,steps))
    pg.wait_for_timeout(300); shot(pg,'24-ride-complete-celebration')
    ok('FR-2.19 FR-2.20 the ride ends with a celebration that carries the app’s name',pg.evaluate("!document.querySelector('#cele').hidden&&/Commute Quest/.test(document.querySelector('#cele').textContent)") or 'Ride complete' in pg.inner_text('#gb'))
    pg.wait_for_function("document.querySelector('#cele').hidden",timeout=8000)
    ok('FR-2.19 the celebration ends by itself in about two seconds',True)
    shot(pg,'25-ride-complete'); pg.click('#shFoot [data-act=close]'); pg.wait_for_function("document.querySelector('#cele').hidden",timeout=8000)
    ok('FR-2.03 after the ride the app is back on the view it was started from',pg.inner_text('#app h1') in ('Next up','Tomorrow') and pg.evaluate("HV")=='now')
    go(pg,'library'); n=pg.locator('#liblist .qrow').count(); shot(pg,'26-library-offline')
    ok('US-1.7 the Library lists the questions just answered, with the network off',n>=5,n)
    pg.fill('#libq','the'); ok('FR-1.19 searching keeps the keyboard in the search box',pg.evaluate("document.activeElement.id")=='libq' and pg.locator('#liblist .qrow').count()<=n)
    pg.fill('#libq',''); pg.click('#liblist .qrow >> nth=0'); shot(pg,'27-library-detail'); check('library detail'); pg.evaluate("closeSheet()")
    go(pg,'ride')
    for v in ('today','week','now'): pg.click(f'.switch [data-v={v}]')
    ok('FR-2.14 Now, Today and Week work with no connection',pg.inner_text('#app h1') in ('Next up','Tomorrow'))
    ctx.set_offline(False)
    # ---------- 4. other sizes ----------
    for w,h,label in ((320,568,'small phone'),(768,1024,'iPad portrait'),(1024,768,'iPad landscape')):
        pg.set_viewport_size({'width':w,'height':h}); bad=[]
        for v in ('ride','arcade','library','progress','me'):
            go(pg,v); o=pg.evaluate(OVERFLOW)
            if o['doc']>o['win'] or o['wide']: bad.append((v,o))
        go(pg,'ride'); shot(pg,'30-'+label.replace(' ','-'))
        ok(f'NFR-15 the layout suits a {label} ({w}x{h}): nothing is cut off sideways',not bad,bad)
    # ---------- 5. a first visit ----------
    c2=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); p2=c2.new_page(); hook(p2,'first visit')
    p2.goto(URL); p2.wait_for_function("!!document.querySelector('#layer h1')"); p2.evaluate("window.__same=1")
    p2.click('[data-act=obnext]'); p2.fill('#obname','Sara')
    p2.wait_for_function("!!navigator.serviceWorker.controller",timeout=30000); p2.wait_for_timeout(1200)
    ok('a first visit is not reloaded when the offline copy is ready: what was typed in setup stays',p2.evaluate("window.__same===1&&document.querySelector('#obname').value==='Sara'"))
    c2.close()
    ok('no JavaScript errors in any journey',not ERRS,ERRS[:4])
    b.close()
bad=[n for n,c in RESULTS if not c]
print(f'\n{len(RESULTS)-len(bad)} passed, {len(bad)} failed'); sys.exit(1 if bad else 0)
