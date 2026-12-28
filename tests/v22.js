/* Checks for version 2.2: the soft fabric look, the same calm, tactile style as the owner's other apps, in Commute Quest's own colours.
   Called from run.js, which runs the checks in order. */
'use strict';
const assert=require('assert');
module.exports=function({t,section,fresh,read}){
  const css=read('css/app.css'),root=css.match(/:root\{[\s\S]*?\}/)[0];
  const tok=n=>{const m=root.match(new RegExp(n.replace(/[-]/g,'\\-')+':([^;]+);'));return m?m[1].trim():null};
  const hex=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
  const lum=c=>{const v=hex(c).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const layer=css.slice(css.indexOf('/* ---- 2.2 soft fabric layer'));

  section('Version 2.2 · a softer look with the same energy');
  t('2.2 the version is 2.2.0 in the app, the offline file and the version history',()=>{assert(/const VERSION='2\.2\.0'/.test(read('js/app.js')));assert(read('sw.js').includes("const CACHE='commute-quest-v2.2.0'"));assert(/^## 2\.2\.0 · \d{4}-\d\d-\d\d · /m.test(read('CHANGELOG.md')))});
  t('2.2 the soft fabric values are named once, in :root',()=>{for(const n of ['--page','--weave','--cloth','--pillow','--wellbg','--seam','--tabon','--soft','--lift','--well','--glowl','--gap','--r-card','--r-row'])assert(tok(n),n);assert(layer.length>500,'the layer is the last section')});
  t('2.2 the layer uses only named values: no colour of its own',()=>assert.deepStrictEqual(layer.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)||[],[]));
  t('2.2 the cloth has a fine weave, and the main surfaces are raised on a soft shadow with rounder corners',()=>{assert.strictEqual((tok('--weave').match(/repeating-linear-gradient/g)||[]).length,2);assert(/\.card,\.panel,\.hero,\.xcard,\.stat,\.badge,\.digbox\{background:var\(--weave\),var\(--cloth\);[^}]*box-shadow:var\(--soft\)/.test(layer));assert(parseFloat(tok('--r-card'))>=28);assert(parseFloat(tok('--r-row'))>=20)});
  t('2.2 buttons are soft pills that sink when tapped, and the main button keeps its lime glow',()=>{assert(/\.btn\{border-radius:999px;/.test(layer));assert(/\.main\{border-radius:999px;box-shadow:var\(--lift\),var\(--glowl\)/.test(layer));assert(/\.btn:active,\.main:active[^{]*\{transform:scale\(\.97\);box-shadow:var\(--well\)\}/.test(layer))});
  t('2.2 fields, search and switches are pressed into the cloth',()=>{assert(/\.switch,\.seg,\.search\{background:var\(--wellbg\);[^}]*box-shadow:var\(--well\)/.test(layer));assert(/input\[type=text\],input\[type=search\],textarea,select\{background:var\(--wellbg\);[^}]*box-shadow:var\(--well\)/.test(layer))});
  t('2.2 sections stand further apart: at least 24 px between them',()=>{assert(parseFloat(tok('--gap'))>=24);assert(/\.wrap,\.sh-inner\{gap:var\(--gap\)\}/.test(layer))});
  t('2.2 the movement stops with Reduce Motion',()=>assert(/@media \(prefers-reduced-motion:reduce\)\{\.btn,\.main\{transition:none\}[^}]*\{transform:none\}\}/.test(layer)));
  t('2.2 text keeps at least 4.5 to 1 contrast on every surface, lime and cyan included',()=>{const out=[];for(const fg of ['--text','--muted','--lime','--cyan','--bad'])for(const bg of ['--bg','--nav','--panel','--panel2'])if(ratio(tok(fg),tok(bg))<4.5)out.push(fg+' on '+bg+' '+ratio(tok(fg),tok(bg)).toFixed(2));
    for(const c of (tok('--cloth')+tok('--pillow')).match(/#[0-9a-fA-F]{6}/g))for(const fg of ['--text','--muted','--lime','--cyan'])if(ratio(tok(fg),c)<4.5)out.push(fg+' on '+c);assert.deepStrictEqual(out,[]);assert(ratio(tok('--ink'),tok('--lime'))>=4.5)});
  t('2.2 states keep their own colours: the rules for chosen, right and wrong are more specific than the layer',()=>{for(const s of ['.opt.ok{','.opt.bad{','.topic.on{','.round.on{','.setrow.on{','.fchip[aria-pressed="true"],.fchip.on{'])assert(css.includes(s),s)});
  t('2.2 the phone shows the new background colour behind the app',()=>{assert(read('index.html').includes('<meta name="theme-color" content="'+tok('--bg')+'">'));const m=JSON.parse(read('manifest.webmanifest'));assert.strictEqual(m.theme_color,tok('--bg'));assert.strictEqual(m.background_color,tok('--bg'))});
  t('2.2 the screens still open with no errors in the new look',async()=>{const a=await fresh();for(const v of ['ride','arcade','deck','library','progress','me','voice']){a.w.location.hash='#'+v;await a.settle(2)}assert.strictEqual(a.errors.length,0,a.errors[0]);a.close()});
};
