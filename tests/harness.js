/* Test harness: loads the real app files into a simulated phone browser (jsdom) with a simulated phone database.
   No network, no build step. Used by run.js and make-fixture.js. It can load version 1.0.0 as well as the current
   version, so an upgrade can be tested with data that the old version really stored. */
'use strict';
const fs=require('fs'),path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const FDBFactory=require('fake-indexeddb/lib/FDBFactory');
const FDBKeyRange=require('fake-indexeddb/lib/FDBKeyRange');

const ROOT=path.join(__dirname,'..');
const URL_='https://shahin-execloud.github.io/commute-quest/';
function voice(name,lang){return{name,lang,voiceURI:name,default:false,localService:true}}
const newDb=()=>new (FDBFactory.default||FDBFactory)();

/* opt: storage {key:rawString}, db (a phone database from newDb(), to keep it across reloads), voices [voice()],
   offline true, reduced true (Reduce Motion), relayUrl, fetch (function), feed (function serving feed/ files), root (folder with the app), date 'YYYY-MM-DD' */
function loadApp(opt){
  opt=opt||{};const root=opt.root||ROOT;const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
  const inline=code=>'<script>'+code.replace(/<\/script/g,'<\\/script')+'\n</script>';
  let html=rd('index.html').replace(/<link rel="stylesheet"[^>]*>/g,'').replace(/<link rel="preload"[^>]*>/g,'');
  html=html.replace(/<script src="([^"]+)"><\/script>/g,(m,src)=>{const code=rd(src);const parts=code.match(/const PARTS=(\[[^\]]*\])/);
    if(!parts)return inline(code);   /* version 1.0.0: one file. Current version: js/app.js names the parts to load in order. */
    const ver=code.match(/const VERSION='[^']*';/)[0];return inline(ver)+(new Function('return '+parts[1])()).map(p=>inline(rd(p))).join('')});
  const errors=[],net=[],feedNet=[];const vc=new VirtualConsole();
  vc.on('jsdomError',e=>errors.push(String(e&&e.detail&&e.detail.stack||e&&e.stack||e)));vc.on('error',e=>errors.push(String(e)));
  const db=opt.db||newDb();
  const dom=new JSDOM(html,{url:URL_,runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
    for(const k of Object.keys(opt.storage||{}))w.localStorage.setItem(k,opt.storage[k]);
    w.matchMedia=q=>({matches:!!opt.reduced&&/reduced-motion/.test(q),addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
    w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){};
    w.indexedDB=db;w.IDBKeyRange=FDBKeyRange.default||FDBKeyRange;
    if(opt.date){const RealDate=w.Date,base=RealDate.parse(opt.date+'T10:00:00');const off=base-RealDate.now();
      class FakeDate extends RealDate{constructor(...a){if(a.length)super(...a);else super(RealDate.now()+off)}static now(){return RealDate.now()+off}}
      w.Date=FakeDate}
    Object.defineProperty(w.navigator,'onLine',{get:()=>!w.__offline,configurable:true});w.__offline=!!opt.offline;
    if(opt.relayUrl!==undefined)w.__relay=opt.relayUrl;
    /* speech: records what would be spoken; tests finish an utterance with w.__endSpeech() */
    w.__spoken=[];w.__cancels=0;w.__utt=null;
    if(!opt.nospeech){w.SpeechSynthesisUtterance=function(t){this.text=t;this.onend=null;this.onerror=null};
      w.speechSynthesis={getVoices:()=>opt.voices||[],speak(u){w.__spoken.push(u);w.__utt=u},cancel(){w.__cancels++;w.__utt=null},pause(){},resume(){},addEventListener(){},removeEventListener(){}}}
    w.__endSpeech=()=>{const u=w.__utt;w.__utt=null;if(u&&u.onend)u.onend({})};
    /* network: every attempt is recorded, and refused unless the test supplies an answer */
    /* The app's own question feed (same site, version 2.1) is kept apart: tests that are not about the feed get none,
       and `net` stays a record of requests to anywhere else. A test supplies the feed with opt.feed. */
    w.fetch=(...a)=>{const u=String(a[0]);if(/^feed\//.test(u)){feedNet.push(u);return opt.feed?opt.feed(...a):Promise.reject(new Error('no feed in this test'))}
      net.push(['fetch',u,a[1]&&a[1].body]);return opt.fetch?opt.fetch(...a):Promise.reject(new Error('offline'))};
    w.XMLHttpRequest=function(){this.open=(m,u)=>net.push(['xhr',String(u)]);this.send=()=>{};this.setRequestHeader=()=>{}};
    w.navigator.sendBeacon=u=>{net.push(['beacon',String(u)]);return false};
    w.addEventListener('error',e=>errors.push(String(e.error&&e.error.stack||e.message)));
    w.addEventListener('unhandledrejection',e=>errors.push('unhandled: '+String(e.reason&&e.reason.stack||e.reason)));
  }});
  const w=dom.window;
  const api={w,dom,db,errors,net,feedNet,
    ev:code=>w.eval(code),
    $:sel=>w.document.querySelector(sel),
    $$:sel=>[...w.document.querySelectorAll(sel)],
    click(sel){const el=typeof sel==='string'?w.document.querySelector(sel):sel;if(!el)throw new Error('nothing to click: '+sel);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));return el},
    text:sel=>{const el=typeof sel==='string'?w.document.querySelector(sel):sel;return el?el.textContent.replace(/\s+/g,' ').trim():''},
    change(sel,set){const el=w.document.querySelector(sel);if(!el)throw new Error('nothing to change: '+sel);set(el);el.dispatchEvent(new w.Event('change',{bubbles:true}));return el},
    type(sel,v){const el=w.document.querySelector(sel);el.value=v;el.dispatchEvent(new w.Event('input',{bubbles:true}));return el},
    storage(){const o={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);o[k]=w.localStorage.getItem(k)}return o},
    /* lets the app's own asynchronous work (database reads and writes) finish */
    async settle(n=6){for(let i=0;i<n;i++)await new Promise(r=>setTimeout(r,12))},
    async until(code,ms=3000){const t0=Date.now();while(Date.now()-t0<ms){if(w.eval(code))return true;await new Promise(r=>setTimeout(r,10))}throw new Error('timed out waiting for: '+code)},
    /* The profile is closed first, so background work still in flight (a quest being stored, the hunt) finds no one
       to draw for once the window is gone. */
    close(){try{w.eval('if(typeof G!=="undefined"&&G&&G.timers)G.timers.forEach(clearTimeout);S=null')}catch(e){}try{w.close()}catch(e){}}};
  return api;
}
module.exports={loadApp,voice,newDb,ROOT};
