/* Saves what a given version of the app stores on a phone, so later versions can prove they upgrade it safely.
   Usage: node make-fixture.js <folder with that version of the app> <output.json>
   Example for the next release:  git worktree add /tmp/cq200 v2.0.0 && node make-fixture.js /tmp/cq200 fixtures/v2.0.0.json
   It drives the app through its own functions: a long-used person with three weeks of rides, a brand-new person,
   and two people with a PIN (NFR-03). */
'use strict';
const fs=require('fs'),path=require('path');
const {loadApp}=require('./harness');
const [root,out]=process.argv.slice(2);
if(!root||!out){console.error('usage: node make-fixture.js <app folder> <output.json>');process.exit(1)}
(async()=>{
const a=loadApp({root});const version=a.ev('VERSION');
const person=(name,topics,len)=>{a.w.__p={name,topics,len};a.ev(`newPerson();OB.name=__p.name;if(__p.topics)OB.topics=__p.topics;OB.len=__p.len||20;obCreate();`);return a.ev('S.id')};
/* answers the quiz on screen: every third question wrong, the rest right */
const quiz=`(function(){let n=0;while(G&&G.quiz&&G.quiz.i<G.quiz.items.length&&n<40){const st=G.quiz,it=st.items[st.i];const right=it._o.indexOf(it.a);pickAns(n%3===2?(right+1)%it._o.length:right);nextQ();n++}
  if(G){const f=G.onDone;G.timers.forEach(clearTimeout);G=null;document.querySelector('#sheet').classList.remove('on');if(f)f()}})`;
const dayPlay=`(function(d,full){today=()=>d;
  runQuiz('Brain quiz',pickItems(['people','sport','tech','music','know','week'],5));${quiz}();
  faQuiz(6);${quiz}();poemQuiz(2);${quiz}();runQuiz('Sharpen the saw',pickItems(['arch'],3));${quiz}();
  if(dueList().length){runReview(null,6);let g=0;while(G&&G.r&&g++<12){G.r.show=true;gradeCard(g%2===0)}if(G)closeSheet()}
  if(full){for(const k of ['am','pm'])for(const id of plan(k))day().rides[k][id]=true;day().done.am=true;day().done.pm=true;S.stats.rides+=2;emit('both')}
  save()})`;
/* 1. long-used person: three weeks of weekday rides, talking points, a headline card, a fresh pack, a card of their own */
const long=person('Shah',null,20);
a.ev(`S.start='2026-11-16';`);
for(let i=0;i<19;i++){const d=a.ev(`addDays('2026-11-16',${i})`);const wd=a.ev(`dow('${d}')`);if(wd===0||wd===6)continue;a.ev(dayPlay+`('${d}',${i%5!==3})`)}
a.ev(`today=()=>'2026-12-04';runTalk();S.talk.push(G.t.i);S.deck['tp'+G.t.i]={f:'Retell: '+F[G.t.i][0],ffa:'',b:F[G.t.i][1],x:F[G.t.i][2],t:'know',box:1,due:addDays(today(),1)};addXP('social',10);emit('talk');closeSheet();
  S.deck['hn'+hash('Rates held')]={f:'Rates held at 4%',ffa:'',b:'The central bank kept rates unchanged',bfa:false,x:'',t:'week',box:1,due:addDays(today(),1)};S.heads.unshift({d:today(),title:'Rates held at 4%',summary:'The central bank kept rates unchanged',talk:''});S.stats.heads++;
  S.deck['u1']={f:'CAP stands for',ffa:'',b:'Consistency, availability, partition tolerance',bfa:false,x:'',t:'mine',box:1,due:addDays(today(),1)};
  (function(){const items=[{q:'Which planet has the most moons?',a:'Saturn',o:['Jupiter','Uranus','Neptune'],x:'Saturn passed Jupiter in 2023.'},{q:'Who painted the Mona Lisa?',a:'Leonardo da Vinci',o:['Raphael','Michelangelo','Titian'],x:'Painted in the early 1500s.'}].map(x=>Object.assign({id:'cl'+hash(x.q),t:'know'},x));
    S.fresh.push(...items.map(i=>i.q));openSheet('Fresh pack');G.quiz={items,i:0,ok:0,ans:false};drawQ();pickAns(G.quiz.items[0]._o.indexOf('Saturn'));nextQ();pickAns((G.quiz.items[1]._o.indexOf('Leonardo da Vinci')+1)%4);nextQ();closeSheet()})();
  S.freezes=1;S.goal=250;save();`);
const backup=a.ev('backupCode()');
/* 2. brand-new person: set up, nothing played */
a.ev(`today=()=>'2026-12-10'`);const fresh=person('Sara',['fa','poet','music','know'],10);a.ev('save()');
/* 3 and 4. two people with a PIN and a little progress */
const pinA=person('Dana',['tech','arch','know'],30);a.ev(dayPlay+`('2026-12-09',true)`);a.ev(`D.profiles.find(p=>p.id===S.id).pin=hashPin('1234',S.id);saveDevice();save()`);
const pinB=person('Omid',['sport','people','music','fa'],20);a.ev(dayPlay+`('2026-12-10',false)`);a.ev(`D.profiles.find(p=>p.id===S.id).pin=hashPin('4321',S.id);saveDevice();save()`);
await a.settle();
if(a.errors.length){console.error(a.errors.join('\n'));process.exit(1)}
const body=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<body>[\s\S]*<\/body>/)[0];
fs.writeFileSync(out,JSON.stringify({version,made:new Date().toISOString().slice(0,10),people:{long,fresh,pinA,pinB},pins:{pinA:'1234',pinB:'4321'},backup,body,storage:a.storage()},null,1));
console.log('saved',out,'from version',version,'-',Object.keys(a.storage()).length,'stored items');a.close();process.exit(0)})();
