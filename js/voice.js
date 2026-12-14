/* Commute Quest read-aloud (US-1.8). Uses only the voices installed on the phone, so it works offline and no text or
   audio is ever sent to a speech service (NFR-19). English text is read with the English voice and Persian text with
   the Persian voice, also inside one mixed sentence (FR-1.25). Where a language has no installed voice, its speaker
   buttons are hidden (FR-1.26). Settings are kept per person in S.voice. */
'use strict';
const Voice=(()=>{
  const FA=/[؀-ۿݐ-ݿﭐ-﷿ﹰ-ﻼ]/;
  const FARUN=/[؀-ۿݐ-ݿﭐ-﷿ﹰ-ﻼ‌‍][؀-ۿݐ-ݿﭐ-﷿ﹰ-ﻼ‌‍\s،؛؟«».!:\-]*/g;
  const syn=()=>{try{return window.speechSynthesis||null}catch(e){return null}};
  let voices=[],onchange=null,current=null,token=0;
  function load(){const s=syn();try{voices=s?(s.getVoices()||[]):[]}catch(e){voices=[]}}
  function init(cb){onchange=cb;load();const s=syn();if(!s)return;
    const h=()=>{const n=voices.length;load();if(voices.length!==n&&onchange)onchange()};
    try{if(s.addEventListener)s.addEventListener('voiceschanged',h);else s.onvoiceschanged=h}catch(e){}}
  const supported=()=>!!syn()&&typeof window.SpeechSynthesisUtterance==='function';
  const langOf=v=>String(v.lang||'').toLowerCase().replace('_','-');
  function list(lang){return voices.filter(v=>langOf(v).startsWith(lang)).sort((a,b)=>(b.localService?1:0)-(a.localService?1:0)||String(a.name).localeCompare(String(b.name)))}
  const has=lang=>supported()&&list(lang).length>0;
  function pick(lang,cfg){const l=list(lang);if(!l.length)return null;const want=cfg&&cfg[lang];
    return l.find(v=>v.voiceURI===want||v.name===want)||(lang==='en'?l.find(v=>langOf(v)==='en-gb'):null)||l[0]}
  const REGION={'en-gb':'British English','en-us':'American English','en-au':'Australian English','en-ie':'Irish English','en-in':'Indian English','en-za':'South African English','en-ca':'Canadian English','fa-ir':'Persian (Iran)','fa-af':'Dari (Afghanistan)','fa':'Persian'};
  const describe=v=>REGION[langOf(v)]||v.lang||'';
  /* Splits text into runs of one language each, so each run can be read by the right voice. */
  function runs(text){const out=[];let last=0;text=String(text||'');FARUN.lastIndex=0;let m;
    while((m=FARUN.exec(text))){if(m.index>last)out.push(['en',text.slice(last,m.index)]);out.push(['fa',m[0]]);last=m.index+m[0].length}
    if(last<text.length)out.push(['en',text.slice(last)]);
    return out.map(([l,t])=>[l,t.replace(/[«»]/g,' ').trim()]).filter(r=>/[\p{L}\p{N}]/u.test(r[1]))}
  /* True when every part of these texts can be read with a voice on this phone. */
  function can(texts,cfg){if(!supported()||!cfg||!cfg.on)return false;const rs=[].concat(texts||[]).flatMap(runs);if(!rs.length)return false;
    return rs.every(r=>has(r[0]))}
  function stop(){token++;const s=syn();try{if(s)s.cancel()}catch(e){}if(current&&current.done)current.done();current=null}
  const speaking=key=>!!current&&current.key===key;
  /* Reads the texts in order. Calling it again with the same key stops the audio (FR-1.24). */
  function say(key,texts,cfg,done){if(speaking(key)){stop();return false}stop();const s=syn();if(!s||!cfg)return false;
    const rs=[].concat(texts||[]).flatMap(t=>runs(t).concat([['pause','']])).filter((r,i,a)=>r[0]!=='pause'||i<a.length-1);
    const us=[];for(const [lang,t] of rs){if(lang==='pause')continue;const v=pick(lang,cfg);if(!v)continue;
      const u=new window.SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=cfg.rate||1;us.push(u)}
    if(!us.length)return false;const my=++token;current={key,done};
    const end=()=>{if(my!==token)return;const d=current&&current.done;current=null;if(d)d()};
    us[us.length-1].onend=end;us.forEach(u=>{u.onerror=()=>{if(u===us[us.length-1])end()}});
    try{us.forEach(u=>s.speak(u))}catch(e){end();return false}
    return true}
  function sample(lang,uri,cfg){const c=Object.assign({},cfg,{on:true});c[lang]=uri;
    return say('sample:'+uri,lang==='fa'?'سلام. این صدای فارسی برنامه است.':'Hello. This is how I will read your questions.',c)}
  return{init,supported,list,has,pick,describe,runs,can,say,stop,speaking,sample,isFa:t=>FA.test(String(t||''))}
})();
