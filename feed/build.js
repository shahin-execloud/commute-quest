#!/usr/bin/env node
/* Builds the question packs that the app downloads (US-3.1).
   Each file in feed/src/ is one pack, written in the plain format described in docs/FEED.md.
   This script turns every source file into feed/<pack>.json and rewrites feed/index.json, the list the app reads.
   Run from the project folder:  node feed/build.js        Add --check to verify without writing.
   It stops with an error, and writes nothing, if any question breaks a rule. */
'use strict';
const fs=require('fs'),path=require('path');
const DIR=__dirname,SRC=path.join(DIR,'src'),CHECK=process.argv.includes('--check');
const TOPICS=['fa','poet','music','people','sport','tech','arch','know'];
const FA=/[؀-ۿ]/g;
const norm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const errors=[];
function parse(file){const id=path.basename(file,'.txt'),lines=fs.readFileSync(file,'utf8').split(/\r?\n/);const items=[];let cur=null,date='';
  const bad=(n,m)=>errors.push(`${id}.txt line ${n}: ${m}`);
  lines.forEach((raw,i)=>{const n=i+1,l=raw.trim();if(!l||l.startsWith('#')){if(l.startsWith('# date:'))date=l.slice(7).trim();return}
    if(l[0]==='@'){const p=l.slice(1).trim().split(/\s+/);cur={line:n,t:p[0],lvl:Number(p[1]),era:'',g:''};
      for(const x of p.slice(2)){if(x==='recent'||x==='historic')cur.era=x;else if(x.startsWith('g='))cur.g=x.slice(2);else bad(n,'unknown word "'+x+'"')}
      items.push(cur);return}
    const m=/^([FQAOTXMR])\s+(.*)$/.exec(l);if(!m||!cur)return bad(n,'cannot read this line');const v=m[2].trim();
    const key={F:'qfa',Q:'q',A:'a',T:'tip',X:'x',M:'more'}[m[1]];
    if(key){if(cur[key])bad(n,m[1]+' given twice');cur[key]=v}
    else if(m[1]==='O')cur.o=v.split('|').map(s=>s.trim()).filter(Boolean);
    else cur.read=v.split(';').map(s=>s.trim()).filter(Boolean).map(t=>({t}))});
  return{id,date,items}}
const words=s=>s.split(/\s+/).filter(Boolean).length;
function check(pack,seen){const out=[];
  for(const it of pack.items){const at=`${pack.id}.txt line ${it.line}`,bad=m=>errors.push(`${at}: ${m}`);
    if(!TOPICS.includes(it.t))bad('unknown topic '+it.t);if(!(it.lvl>=1&&it.lvl<=5))bad('level must be 1 to 5');
    for(const k of ['q','a','tip','x','more'])if(!it[k])bad('missing '+k);
    if(!it.o||it.o.length!==3)bad('needs exactly three wrong options');if(!it.read||!it.read.length)bad('needs at least one further-reading title (R)');
    if(it.t==='tech'&&!it.era)bad('a tech question must say recent or historic');
    if(errors.length>40)break;if(!it.q||!it.a||!it.o)continue;
    const na=norm(it.a),all=[it.a,...it.o].map(norm);if(new Set(all).size!==4)bad('two options are the same');
    if(na.length>=3&&norm(it.tip).includes(na))bad('the tip gives the answer away');
    if(it.q.length>400||it.a.length>140)bad('question or answer too long');
    if(words(it.x||'')>50)bad('short explanation over 50 words');const mw=words(it.more||'');if(mw<35||mw>130)bad(`longer explanation is ${mw} words (35 to 130)`);
    if([it.q,it.a,it.tip,it.x,it.more,...it.o].some(s=>/[|<>]/.test(s||'')))bad('contains | < or >');
    const key=norm((it.qfa||'')+' '+it.q);if(seen.has(key))bad('the same question is already in '+seen.get(key));seen.set(key,pack.id);
    const fa=s=>(s.match(FA)||[]).length>s.replace(/\s/g,'').length/2;
    const o={t:it.t,lvl:it.lvl,q:it.q};if(it.qfa)o.qfa=it.qfa;o.a=it.a;o.o=it.o;if(fa(it.a)&&it.o.every(fa))o.optfa=true;
    Object.assign(o,{tip:it.tip,x:it.x,more:it.more});if(it.era)o.era=it.era;if(it.g)o.g=it.g;o.read=it.read;out.push(o)}
  return out}
/* built-in questions must not be repeated by a pack */
function builtIn(){const seen=new Map();try{const f=new Function(fs.readFileSync(path.join(DIR,'..','js','data.js'),'utf8')+';return {QD,W}');const {QD,W}=f();
    for(const t in QD)for(const r of QD[t])seen.set(norm(r[0]),'the built-in questions');for(const w of W)seen.set(norm(w[0]+' What does this mean?'),'the built-in words')}catch(e){errors.push('could not read js/data.js: '+e.message)}
  return seen}
const files=fs.existsSync(SRC)?fs.readdirSync(SRC).filter(f=>f.endsWith('.txt')).sort():[];
const seen=builtIn(),index={v:1,updated:'',packs:[]},stats={};let total=0;const outs=[];
for(const f of files){const pack=parse(path.join(SRC,f));if(!/^\d{4}-\d{2}-\d{2}$/.test(pack.date))errors.push(`${f}: first lines must include "# date: YYYY-MM-DD"`);
  const items=check(pack,seen);const json=JSON.stringify({v:1,id:pack.id,date:pack.date,items});
  if(Buffer.byteLength(json)>300*1024)errors.push(`${f}: pack is over 300 KB`);
  for(const it of items){const s=stats[it.t]||(stats[it.t]={n:0,l:[0,0,0,0,0,0],recent:0,historic:0});s.n++;s.l[it.lvl]++;if(it.era)s[it.era]++}
  total+=items.length;outs.push([pack.id+'.json',json]);index.packs.push({id:pack.id,file:'feed/'+pack.id+'.json',date:pack.date,n:items.length});if(pack.date>index.updated)index.updated=pack.date}
if(errors.length){console.error(errors.slice(0,60).join('\n'));console.error(`\n${errors.length} problem(s). Nothing was written.`);process.exit(1)}
if(!CHECK){for(const [name,json] of outs)fs.writeFileSync(path.join(DIR,name),json+'\n');fs.writeFileSync(path.join(DIR,'index.json'),JSON.stringify(index,null,1)+'\n')}
console.log(`${files.length} pack(s), ${total} questions${CHECK?' (checked, not written)':''}`);
for(const t of TOPICS){const s=stats[t];if(s)console.log(`  ${t.padEnd(7)} ${String(s.n).padStart(3)}  levels 1-5: ${s.l.slice(1).join(' ')}${s.recent+s.historic?`  recent ${s.recent} / historic ${s.historic}`:''}`)}
